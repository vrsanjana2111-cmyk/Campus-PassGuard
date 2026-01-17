
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";

const upload = multer({ 
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = 'uploads';
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir);
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  })
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  // Auth (Mock/Simple)
  app.post(api.auth.login.path, (req, res) => {
    const { role, passcode } = req.body;
    let valid = false;
    
    if (role === 'student' && passcode === 'studentatvtu') valid = true;
    if (role === 'faculty' && passcode === 'faculty2026') valid = true;
    if (role === 'warden' && passcode === 'hostelwarden2026') valid = true;

    if (valid) {
      res.json({ success: true, role });
    } else {
      res.status(401).json({ message: "Invalid passcode" });
    }
  });

  // Requests
  app.get(api.requests.list.path, async (req, res) => {
    const role = req.query.role as 'student' | 'faculty' | 'warden' | undefined;
    const type = req.query.type as 'gatepass' | 'outpass' | undefined;
    const gender = req.query.gender as 'boy' | 'girl' | undefined;
    const requests = await storage.getRequests(role, type, gender);
    res.json(requests);
  });

  app.post(api.requests.create.path, async (req, res) => {
    try {
      const input = api.requests.create.input.parse(req.body);
      const request = await storage.createRequest(input);
      res.status(201).json(request);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.requests.get.path, async (req, res) => {
    const request = await storage.getRequest(Number(req.params.id));
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    res.json(request);
  });

  app.patch(api.requests.updateStatus.path, async (req, res) => {
    try {
      const { role, status, reason } = req.body;
      const id = Number(req.params.id);
      const updated = await storage.updateRequestStatus(id, role, status, reason);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: (err as Error).message });
    }
  });

  // Upload
  app.post(api.upload.create.path, upload.single('file'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const url = `/uploads/${req.file.filename}`;
    res.json({ url });
  });

  return httpServer;
}

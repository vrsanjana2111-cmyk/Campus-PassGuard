
import { pgTable, text, serial, timestamp, varchar, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const requests = pgTable("requests", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 20 }).notNull(), // 'gatepass' | 'outpass'
  gender: varchar("gender", { length: 10 }).notNull(), // 'boy' | 'girl'
  studentName: text("student_name").notNull(),
  class: text("class").notNull(),
  branch: text("branch").notNull(),
  mobile: text("mobile").notNull(),
  hostel: text("hostel").notNull(),
  room: text("room"), // Optional for gatepass
  duration: text("duration").notNull(),
  reason: text("reason").notNull(),
  photoUrl: text("photo_url").notNull(),
  
  // Approval Workflow
  status: varchar("status", { length: 20 }).default("pending").notNull(), // 'pending' | 'approved' | 'rejected'
  facultyStatus: varchar("faculty_status", { length: 20 }).default("pending").notNull(), // 'pending' | 'approved' | 'rejected' | 'not_required'
  wardenStatus: varchar("warden_status", { length: 20 }).default("pending").notNull(), // 'pending' | 'approved' | 'rejected'
  
  rejectionReason: text("rejection_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertRequestSchema = createInsertSchema(requests).omit({ 
  id: true, 
  createdAt: true,
  status: true,
  facultyStatus: true,
  wardenStatus: true,
  rejectionReason: true 
});

export type Request = typeof requests.$inferSelect;
export type InsertRequest = z.infer<typeof insertRequestSchema>;

export type CreateRequestInput = InsertRequest;
export type UpdateRequestStatusInput = {
  role: 'faculty' | 'warden';
  status: 'approved' | 'rejected';
  reason?: string;
};

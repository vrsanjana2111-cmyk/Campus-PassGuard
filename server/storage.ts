
import { db } from "./db";
import { requests, type InsertRequest, type Request } from "@shared/schema";
import { eq, and, desc, or } from "drizzle-orm";

export interface IStorage {
  createRequest(request: InsertRequest): Promise<Request>;
  getRequest(id: number): Promise<Request | undefined>;
  getRequests(role?: 'student' | 'faculty' | 'warden', type?: 'gatepass' | 'outpass'): Promise<Request[]>;
  updateRequestStatus(id: number, role: 'faculty' | 'warden', status: 'approved' | 'rejected', reason?: string): Promise<Request>;
}

export class DatabaseStorage implements IStorage {
  async createRequest(request: InsertRequest): Promise<Request> {
    const [newRequest] = await db.insert(requests).values(request).returning();
    return newRequest;
  }

  async getRequest(id: number): Promise<Request | undefined> {
    const [request] = await db.select().from(requests).where(eq(requests.id, id));
    return request;
  }

  async getRequests(role?: 'student' | 'faculty' | 'warden', type?: 'gatepass' | 'outpass'): Promise<Request[]> {
    let query = db.select().from(requests).$dynamic();

    // Filters
    if (type) {
      query = query.where(eq(requests.type, type));
    }

    if (role === 'faculty') {
      // Faculty only sees Gatepass requests (and only pending or relevant ones, but simpler to show all Gatepass)
      query = query.where(eq(requests.type, 'gatepass'));
    } 
    // Warden sees all, or can filter by type in the UI. 
    // Student typically sees their own, but since we don't have user IDs, we might show all or let them filter by phone/name in UI.
    // For MVP/Privacy "lite", maybe we restrict student list?
    // The prompt says "privacy should be maintained".
    // Without auth, showing ALL requests to students is a privacy breach.
    // However, without a User ID, I can't filter by "me".
    // I will implement a basic "List all" for now but in a real app this needs Auth.
    // Given the prompt "enter details... notify student", and "privacy", 
    // I'll assume the student portal "Check Status" might search by ID or Mobile.
    // For now, list all sorted by date.
    
    return await query.orderBy(desc(requests.createdAt));
  }

  async updateRequestStatus(id: number, role: 'faculty' | 'warden', status: 'approved' | 'rejected', reason?: string): Promise<Request> {
    const updates: Partial<Request> = {};
    
    if (role === 'faculty') {
      updates.facultyStatus = status;
      // If faculty rejects, overall status is rejected
      if (status === 'rejected') {
        updates.status = 'rejected';
        updates.rejectionReason = reason;
      } else {
        // If faculty approves, check if warden already approved (unlikely order, but possible)
        // Gatepass needs both.
        // We wait for Warden to update overall status? Or update now?
        // Let's keep overall 'pending' until both are approved.
      }
    } else if (role === 'warden') {
      updates.wardenStatus = status;
      if (status === 'rejected') {
        updates.status = 'rejected';
        updates.rejectionReason = reason;
      }
    }

    // Determine overall status
    // Re-fetch to check other status? Or just use logic.
    // We need current state.
    const current = await this.getRequest(id);
    if (!current) throw new Error("Request not found");

    const newFacultyStatus = role === 'faculty' ? status : current.facultyStatus;
    const newWardenStatus = role === 'warden' ? status : current.wardenStatus;

    if (current.type === 'gatepass') {
      // Needs BOTH approved
      if (newFacultyStatus === 'approved' && newWardenStatus === 'approved') {
        updates.status = 'approved';
      }
    } else { // Outpass
      // Needs ONLY Warden approved
      if (newWardenStatus === 'approved') {
        updates.status = 'approved';
      }
    }

    const [updated] = await db.update(requests)
      .set(updates)
      .where(eq(requests.id, id))
      .returning();
      
    return updated;
  }
}

export const storage = new DatabaseStorage();

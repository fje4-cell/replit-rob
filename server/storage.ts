import { db } from "./db";
import { eq, desc, like, or, sql, and } from "drizzle-orm";
import {
  users,
  clients,
  engagements,
  scheduledEvents,
  type User,
  type InsertUser,
  type Client,
  type InsertClient,
  type Engagement,
  type InsertEngagement,
  type ScheduledEvent,
  type InsertScheduledEvent,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client | undefined>;

  getEngagements(filters?: { status?: string; search?: string }): Promise<(Engagement & { client?: Client; manager?: User })[]>;
  getEngagement(id: string): Promise<(Engagement & { client?: Client; manager?: User }) | undefined>;
  getEngagementsByClient(clientId: string): Promise<Engagement[]>;
  createEngagement(engagement: InsertEngagement): Promise<Engagement>;
  updateEngagement(id: string, engagement: Partial<InsertEngagement>): Promise<Engagement | undefined>;
  deleteEngagement(id: string): Promise<boolean>;
  generateRequestNumber(): Promise<string>;

  getScheduledEvents(): Promise<ScheduledEvent[]>;
  getScheduledEventsByEngagement(engagementId: string): Promise<ScheduledEvent[]>;
  createScheduledEvent(event: InsertScheduledEvent): Promise<ScheduledEvent>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getClients(): Promise<Client[]> {
    return db.select().from(clients).orderBy(desc(clients.createdAt));
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client;
  }

  async createClient(insertClient: InsertClient): Promise<Client> {
    const [client] = await db.insert(clients).values(insertClient).returning();
    return client;
  }

  async updateClient(id: string, updateData: Partial<InsertClient>): Promise<Client | undefined> {
    const [client] = await db
      .update(clients)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(clients.id, id))
      .returning();
    return client;
  }

  async getEngagements(filters?: { status?: string; search?: string }): Promise<(Engagement & { client?: Client; manager?: User })[]> {
    let query = db
      .select({
        engagement: engagements,
        client: clients,
        manager: users,
      })
      .from(engagements)
      .leftJoin(clients, eq(engagements.clientId, clients.id))
      .leftJoin(users, eq(engagements.managerId, users.id))
      .orderBy(desc(engagements.createdAt));

    const results = await query;
    
    let filtered = results.map(r => ({
      ...r.engagement,
      client: r.client ?? undefined,
      manager: r.manager ?? undefined,
    }));

    if (filters?.status && filters.status !== 'all') {
      filtered = filtered.filter(e => e.status === filters.status);
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(e => 
        e.title.toLowerCase().includes(searchLower) ||
        e.requestNumber.toLowerCase().includes(searchLower) ||
        e.client?.name.toLowerCase().includes(searchLower)
      );
    }

    return filtered;
  }

  async getEngagement(id: string): Promise<(Engagement & { client?: Client; manager?: User }) | undefined> {
    const [result] = await db
      .select({
        engagement: engagements,
        client: clients,
        manager: users,
      })
      .from(engagements)
      .leftJoin(clients, eq(engagements.clientId, clients.id))
      .leftJoin(users, eq(engagements.managerId, users.id))
      .where(eq(engagements.id, id));

    if (!result) return undefined;

    return {
      ...result.engagement,
      client: result.client ?? undefined,
      manager: result.manager ?? undefined,
    };
  }

  async getEngagementsByClient(clientId: string): Promise<Engagement[]> {
    return db
      .select()
      .from(engagements)
      .where(eq(engagements.clientId, clientId))
      .orderBy(desc(engagements.createdAt));
  }

  async generateRequestNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `TR-${year}-`;
    
    const [lastEngagement] = await db
      .select({ requestNumber: engagements.requestNumber })
      .from(engagements)
      .where(like(engagements.requestNumber, `${prefix}%`))
      .orderBy(desc(engagements.requestNumber))
      .limit(1);

    let nextNumber = 1;
    if (lastEngagement?.requestNumber) {
      const lastNumber = parseInt(lastEngagement.requestNumber.replace(prefix, ''), 10);
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    return `${prefix}${nextNumber.toString().padStart(3, '0')}`;
  }

  async createEngagement(insertEngagement: InsertEngagement): Promise<Engagement> {
    const requestNumber = await this.generateRequestNumber();
    const [engagement] = await db
      .insert(engagements)
      .values({ ...insertEngagement, requestNumber })
      .returning();
    return engagement;
  }

  async updateEngagement(id: string, updateData: Partial<InsertEngagement>): Promise<Engagement | undefined> {
    const [engagement] = await db
      .update(engagements)
      .set({ ...updateData, updatedAt: new Date(), lastActivityAt: new Date() })
      .where(eq(engagements.id, id))
      .returning();
    return engagement;
  }

  async deleteEngagement(id: string): Promise<boolean> {
    const result = await db.delete(engagements).where(eq(engagements.id, id)).returning();
    return result.length > 0;
  }

  async getScheduledEvents(): Promise<ScheduledEvent[]> {
    return db.select().from(scheduledEvents).orderBy(desc(scheduledEvents.date));
  }

  async getScheduledEventsByEngagement(engagementId: string): Promise<ScheduledEvent[]> {
    return db
      .select()
      .from(scheduledEvents)
      .where(eq(scheduledEvents.engagementId, engagementId))
      .orderBy(scheduledEvents.date);
  }

  async createScheduledEvent(insertEvent: InsertScheduledEvent): Promise<ScheduledEvent> {
    const [event] = await db.insert(scheduledEvents).values(insertEvent).returning();
    return event;
  }
}

export const storage = new DatabaseStorage();

import { db } from "./db";
import { eq, desc, like, or, sql, and, gte, lte, ilike } from "drizzle-orm";
import {
  users,
  clients,
  engagements,
  scheduledEvents,
  communications,
  clientDocuments,
  engagementDocuments,
  trainerAvailability,
  engagementCosts,
  checklistItems,
  attendees,
  costCategories,
  systemSettings,
  engagementEmails,
  unassignedEmails,
  type User,
  type InsertUser,
  type Client,
  type InsertClient,
  type Engagement,
  type InsertEngagement,
  type ScheduledEvent,
  type InsertScheduledEvent,
  type Communication,
  type InsertCommunication,
  type ClientDocument,
  type InsertClientDocument,
  type EngagementDocument,
  type InsertEngagementDocument,
  type TrainerAvailability,
  type InsertTrainerAvailability,
  type EngagementCost,
  type InsertEngagementCost,
  type ChecklistItem,
  type InsertChecklistItem,
  type Attendee,
  type InsertAttendee,
  type CostCategory,
  type InsertCostCategory,
  type SystemSettings,
  type InsertSystemSettings,
  type EngagementEmail,
  type InsertEngagementEmail,
  type UnassignedEmail,
  type InsertUnassignedEmail,
} from "@shared/schema";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getUsers(): Promise<User[]>;
  getTrainers(): Promise<User[]>;

  getClients(): Promise<Client[]>;
  getActiveClients(): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  createClient(client: InsertClient): Promise<Client>;
  updateClient(id: string, client: Partial<InsertClient>): Promise<Client | undefined>;

  getClientDocuments(clientId: string): Promise<ClientDocument[]>;
  createClientDocument(doc: InsertClientDocument): Promise<ClientDocument>;
  updateClientDocument(id: string, doc: Partial<InsertClientDocument>): Promise<ClientDocument | undefined>;
  deleteClientDocument(id: string): Promise<boolean>;

  getEngagements(filters?: { status?: string; search?: string }): Promise<(Engagement & { client?: Client; manager?: User })[]>;
  getEngagement(id: string): Promise<(Engagement & { client?: Client; manager?: User }) | undefined>;
  getEngagementsByClient(clientId: string): Promise<Engagement[]>;
  createEngagement(engagement: InsertEngagement): Promise<Engagement>;
  updateEngagement(id: string, engagement: Partial<InsertEngagement>): Promise<Engagement | undefined>;
  deleteEngagement(id: string): Promise<boolean>;
  generateRequestNumber(): Promise<string>;

  getCommunicationsByEngagement(engagementId: string): Promise<Communication[]>;
  createCommunication(comm: InsertCommunication): Promise<Communication>;

  getEngagementCosts(engagementId: string): Promise<EngagementCost[]>;
  createEngagementCost(cost: InsertEngagementCost): Promise<EngagementCost>;
  updateEngagementCost(id: string, cost: Partial<InsertEngagementCost>): Promise<EngagementCost | undefined>;
  deleteEngagementCost(id: string): Promise<boolean>;

  getEngagementDocuments(engagementId: string): Promise<EngagementDocument[]>;
  createEngagementDocument(doc: InsertEngagementDocument): Promise<EngagementDocument>;
  updateEngagementDocument(id: string, doc: Partial<InsertEngagementDocument>): Promise<EngagementDocument | undefined>;
  deleteEngagementDocument(id: string): Promise<boolean>;

  getScheduledEvents(): Promise<ScheduledEvent[]>;
  getScheduledEventsByEngagement(engagementId: string): Promise<ScheduledEvent[]>;
  getScheduledEventsByTrainer(trainerId: string): Promise<ScheduledEvent[]>;
  createScheduledEvent(event: InsertScheduledEvent): Promise<ScheduledEvent>;
  deleteScheduledEvent(id: string): Promise<boolean>;

  getTrainerAvailability(trainerId: string): Promise<TrainerAvailability[]>;
  getTrainerAvailabilityInRange(trainerId: string, startDate: Date, endDate: Date): Promise<TrainerAvailability[]>;
  createTrainerAvailability(availability: InsertTrainerAvailability): Promise<TrainerAvailability>;
  deleteTrainerAvailability(id: string): Promise<boolean>;

  getChecklistItems(engagementId: string): Promise<ChecklistItem[]>;
  createChecklistItem(item: InsertChecklistItem): Promise<ChecklistItem>;
  updateChecklistItem(id: string, item: Partial<InsertChecklistItem>): Promise<ChecklistItem | undefined>;
  deleteChecklistItem(id: string): Promise<boolean>;

  getAttendees(engagementId: string): Promise<Attendee[]>;
  createAttendee(attendee: InsertAttendee): Promise<Attendee>;
  createAttendees(attendees: InsertAttendee[]): Promise<Attendee[]>;
  updateAttendee(id: string, attendee: Partial<InsertAttendee>): Promise<Attendee | undefined>;
  deleteAttendee(id: string): Promise<boolean>;
  deleteAttendeesByEngagement(engagementId: string): Promise<boolean>;

  getCostCategories(): Promise<CostCategory[]>;
  createCostCategory(category: InsertCostCategory): Promise<CostCategory>;
  updateCostCategory(id: string, category: Partial<InsertCostCategory>): Promise<CostCategory | undefined>;
  deleteCostCategory(id: string): Promise<boolean>;

  searchClients(query: string): Promise<Client[]>;
  updateClientStatus(clientId: string): Promise<Client | undefined>;

  getSystemSettings(): Promise<SystemSettings>;
  updateSystemSettings(settings: Partial<InsertSystemSettings>): Promise<SystemSettings>;

  // Email filing
  generateEmailAlias(engagementId: string): Promise<string>;
  getEngagementByEmailAlias(emailAlias: string): Promise<Engagement | undefined>;
  getEngagementEmails(engagementId: string): Promise<EngagementEmail[]>;
  getEngagementEmail(id: string): Promise<EngagementEmail | undefined>;
  createEngagementEmail(email: InsertEngagementEmail): Promise<EngagementEmail>;
  emailExists(messageId: string): Promise<boolean>;
  getUnassignedEmails(): Promise<UnassignedEmail[]>;
  createUnassignedEmail(email: InsertUnassignedEmail): Promise<UnassignedEmail>;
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

  async deleteScheduledEvent(id: string): Promise<boolean> {
    const result = await db.delete(scheduledEvents).where(eq(scheduledEvents.id, id)).returning();
    return result.length > 0;
  }

  async getUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(users.name);
  }

  async getTrainers(): Promise<User[]> {
    return db.select().from(users).where(eq(users.role, 'trainer')).orderBy(users.name);
  }

  async getActiveClients(): Promise<Client[]> {
    return db.select().from(clients).where(eq(clients.status, 'active')).orderBy(clients.name);
  }

  async getClientDocuments(clientId: string): Promise<ClientDocument[]> {
    return db
      .select()
      .from(clientDocuments)
      .where(eq(clientDocuments.clientId, clientId))
      .orderBy(desc(clientDocuments.createdAt));
  }

  async createClientDocument(doc: InsertClientDocument): Promise<ClientDocument> {
    const [document] = await db.insert(clientDocuments).values(doc).returning();
    return document;
  }

  async updateClientDocument(id: string, updateData: Partial<InsertClientDocument>): Promise<ClientDocument | undefined> {
    const [document] = await db
      .update(clientDocuments)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(clientDocuments.id, id))
      .returning();
    return document;
  }

  async deleteClientDocument(id: string): Promise<boolean> {
    const result = await db.delete(clientDocuments).where(eq(clientDocuments.id, id)).returning();
    return result.length > 0;
  }

  async getCommunicationsByEngagement(engagementId: string): Promise<Communication[]> {
    return db
      .select()
      .from(communications)
      .where(eq(communications.engagementId, engagementId))
      .orderBy(desc(communications.timestamp));
  }

  async createCommunication(comm: InsertCommunication): Promise<Communication> {
    const [communication] = await db.insert(communications).values(comm).returning();
    return communication;
  }

  async getEngagementCosts(engagementId: string): Promise<EngagementCost[]> {
    return db
      .select()
      .from(engagementCosts)
      .where(eq(engagementCosts.engagementId, engagementId))
      .orderBy(desc(engagementCosts.createdAt));
  }

  async createEngagementCost(cost: InsertEngagementCost): Promise<EngagementCost> {
    const [engagementCost] = await db.insert(engagementCosts).values(cost).returning();
    return engagementCost;
  }

  async updateEngagementCost(id: string, updateData: Partial<InsertEngagementCost>): Promise<EngagementCost | undefined> {
    const [cost] = await db
      .update(engagementCosts)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(engagementCosts.id, id))
      .returning();
    return cost;
  }

  async deleteEngagementCost(id: string): Promise<boolean> {
    const result = await db.delete(engagementCosts).where(eq(engagementCosts.id, id)).returning();
    return result.length > 0;
  }

  async getEngagementDocuments(engagementId: string): Promise<EngagementDocument[]> {
    return db
      .select()
      .from(engagementDocuments)
      .where(eq(engagementDocuments.engagementId, engagementId))
      .orderBy(desc(engagementDocuments.createdAt));
  }

  async createEngagementDocument(doc: InsertEngagementDocument): Promise<EngagementDocument> {
    const [document] = await db.insert(engagementDocuments).values(doc).returning();
    return document;
  }

  async updateEngagementDocument(id: string, updateData: Partial<InsertEngagementDocument>): Promise<EngagementDocument | undefined> {
    const [document] = await db
      .update(engagementDocuments)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(engagementDocuments.id, id))
      .returning();
    return document;
  }

  async deleteEngagementDocument(id: string): Promise<boolean> {
    const result = await db.delete(engagementDocuments).where(eq(engagementDocuments.id, id)).returning();
    return result.length > 0;
  }

  async getScheduledEventsByTrainer(trainerId: string): Promise<ScheduledEvent[]> {
    return db
      .select()
      .from(scheduledEvents)
      .where(eq(scheduledEvents.instructorId, trainerId))
      .orderBy(scheduledEvents.date);
  }

  async getTrainerAvailability(trainerId: string): Promise<TrainerAvailability[]> {
    return db
      .select()
      .from(trainerAvailability)
      .where(eq(trainerAvailability.trainerId, trainerId))
      .orderBy(trainerAvailability.startDate);
  }

  async getTrainerAvailabilityInRange(trainerId: string, startDate: Date, endDate: Date): Promise<TrainerAvailability[]> {
    return db
      .select()
      .from(trainerAvailability)
      .where(
        and(
          eq(trainerAvailability.trainerId, trainerId),
          gte(trainerAvailability.startDate, startDate),
          lte(trainerAvailability.endDate, endDate)
        )
      )
      .orderBy(trainerAvailability.startDate);
  }

  async createTrainerAvailability(availability: InsertTrainerAvailability): Promise<TrainerAvailability> {
    const [block] = await db.insert(trainerAvailability).values(availability).returning();
    return block;
  }

  async deleteTrainerAvailability(id: string): Promise<boolean> {
    const result = await db.delete(trainerAvailability).where(eq(trainerAvailability.id, id)).returning();
    return result.length > 0;
  }

  async getChecklistItems(engagementId: string): Promise<ChecklistItem[]> {
    return db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.engagementId, engagementId))
      .orderBy(desc(checklistItems.createdAt));
  }

  async createChecklistItem(item: InsertChecklistItem): Promise<ChecklistItem> {
    const [checklistItem] = await db.insert(checklistItems).values(item).returning();
    return checklistItem;
  }

  async updateChecklistItem(id: string, updateData: Partial<InsertChecklistItem>): Promise<ChecklistItem | undefined> {
    const [item] = await db
      .update(checklistItems)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(checklistItems.id, id))
      .returning();
    return item;
  }

  async deleteChecklistItem(id: string): Promise<boolean> {
    const result = await db.delete(checklistItems).where(eq(checklistItems.id, id)).returning();
    return result.length > 0;
  }

  async getAttendees(engagementId: string): Promise<Attendee[]> {
    return db
      .select()
      .from(attendees)
      .where(eq(attendees.engagementId, engagementId))
      .orderBy(attendees.name);
  }

  async createAttendee(attendee: InsertAttendee): Promise<Attendee> {
    const [created] = await db.insert(attendees).values(attendee).returning();
    return created;
  }

  async createAttendees(attendeeList: InsertAttendee[]): Promise<Attendee[]> {
    if (attendeeList.length === 0) return [];
    const created = await db.insert(attendees).values(attendeeList).returning();
    return created;
  }

  async updateAttendee(id: string, updateData: Partial<InsertAttendee>): Promise<Attendee | undefined> {
    const [updated] = await db
      .update(attendees)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(attendees.id, id))
      .returning();
    return updated;
  }

  async deleteAttendee(id: string): Promise<boolean> {
    const result = await db.delete(attendees).where(eq(attendees.id, id)).returning();
    return result.length > 0;
  }

  async deleteAttendeesByEngagement(engagementId: string): Promise<boolean> {
    await db.delete(attendees).where(eq(attendees.engagementId, engagementId));
    return true;
  }

  async getCostCategories(): Promise<CostCategory[]> {
    return db
      .select()
      .from(costCategories)
      .orderBy(costCategories.name);
  }

  async createCostCategory(category: InsertCostCategory): Promise<CostCategory> {
    const [created] = await db.insert(costCategories).values(category).returning();
    return created;
  }

  async updateCostCategory(id: string, updateData: Partial<InsertCostCategory>): Promise<CostCategory | undefined> {
    const [updated] = await db
      .update(costCategories)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(costCategories.id, id))
      .returning();
    return updated;
  }

  async deleteCostCategory(id: string): Promise<boolean> {
    const result = await db.delete(costCategories).where(eq(costCategories.id, id)).returning();
    return result.length > 0;
  }

  async searchClients(query: string): Promise<Client[]> {
    const searchPattern = `%${query}%`;
    return db
      .select()
      .from(clients)
      .where(
        or(
          ilike(clients.name, searchPattern),
          ilike(clients.contactEmail, searchPattern),
          ilike(clients.contactName, searchPattern)
        )
      )
      .orderBy(clients.name)
      .limit(10);
  }

  async updateClientStatus(clientId: string): Promise<Client | undefined> {
    const activeEngagements = await db
      .select()
      .from(engagements)
      .where(
        and(
          eq(engagements.clientId, clientId),
          or(
            eq(engagements.status, "inquiry"),
            eq(engagements.status, "processing"),
            eq(engagements.status, "scheduled"),
            eq(engagements.status, "tentative"),
            eq(engagements.status, "in_progress")
          )
        )
      );
    
    const status = activeEngagements.length > 0 ? "active" : "inactive";
    const [updated] = await db
      .update(clients)
      .set({ status, updatedAt: new Date() })
      .where(eq(clients.id, clientId))
      .returning();
    return updated;
  }

  async getSystemSettings(): Promise<SystemSettings> {
    const [settings] = await db.select().from(systemSettings).limit(1);
    if (settings) {
      return settings;
    }
    // Create default settings if none exist
    const [created] = await db.insert(systemSettings).values({ timezone: "UTC" }).returning();
    return created;
  }

  async updateSystemSettings(updateData: Partial<InsertSystemSettings>): Promise<SystemSettings> {
    const existing = await this.getSystemSettings();
    const [updated] = await db
      .update(systemSettings)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(systemSettings.id, existing.id))
      .returning();
    return updated;
  }

  // Email filing methods
  async generateEmailAlias(engagementId: string): Promise<string> {
    // Get engagement to create a unique, readable alias
    const engagement = await this.getEngagement(engagementId);
    if (!engagement) {
      throw new Error("Engagement not found");
    }

    // If alias already exists, return it
    if (engagement.emailAlias) {
      return engagement.emailAlias;
    }

    // Generate alias from request number (e.g., "tr-2025-001" from "TR-2025-001")
    const baseAlias = engagement.requestNumber.toLowerCase().replace(/\s+/g, '-');
    
    // Update engagement with the new alias
    await db
      .update(engagements)
      .set({ emailAlias: baseAlias, updatedAt: new Date() })
      .where(eq(engagements.id, engagementId));

    return baseAlias;
  }

  async getEngagementByEmailAlias(emailAlias: string): Promise<Engagement | undefined> {
    const [engagement] = await db
      .select()
      .from(engagements)
      .where(eq(engagements.emailAlias, emailAlias.toLowerCase()));
    return engagement;
  }

  async getEngagementEmails(engagementId: string): Promise<EngagementEmail[]> {
    return db
      .select()
      .from(engagementEmails)
      .where(eq(engagementEmails.engagementId, engagementId))
      .orderBy(desc(engagementEmails.receivedAt));
  }

  async getEngagementEmail(id: string): Promise<EngagementEmail | undefined> {
    const [email] = await db
      .select()
      .from(engagementEmails)
      .where(eq(engagementEmails.id, id));
    return email;
  }

  async createEngagementEmail(email: InsertEngagementEmail): Promise<EngagementEmail> {
    const [created] = await db.insert(engagementEmails).values(email).returning();
    return created;
  }

  async emailExists(messageId: string): Promise<boolean> {
    // Check both tables for duplicate detection
    const [existingEngagement] = await db
      .select({ id: engagementEmails.id })
      .from(engagementEmails)
      .where(eq(engagementEmails.messageId, messageId))
      .limit(1);
    
    if (existingEngagement) return true;

    const [existingUnassigned] = await db
      .select({ id: unassignedEmails.id })
      .from(unassignedEmails)
      .where(eq(unassignedEmails.messageId, messageId))
      .limit(1);

    return !!existingUnassigned;
  }

  async getUnassignedEmails(): Promise<UnassignedEmail[]> {
    return db
      .select()
      .from(unassignedEmails)
      .orderBy(desc(unassignedEmails.receivedAt));
  }

  async createUnassignedEmail(email: InsertUnassignedEmail): Promise<UnassignedEmail> {
    const [created] = await db.insert(unassignedEmails).values(email).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();

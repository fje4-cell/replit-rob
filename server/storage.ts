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
  invoices,
  feedbackSurveys,
  surveyResponses,
  improvementItems,
  auditLogs,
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
  type Invoice,
  type InsertInvoice,
  type FeedbackSurvey,
  type InsertFeedbackSurvey,
  type SurveyResponse,
  type InsertSurveyResponse,
  type ImprovementItem,
  type InsertImprovementItem,
  type AuditLog,
  type InsertAuditLog,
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
  getEngagementCostsTotal(engagementId: string): Promise<{ total: number; costs: EngagementCost[] }>;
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

  // Invoicing
  getInvoices(filters?: { 
    includeArchived?: boolean; 
    year?: number; 
    quarter?: number; 
    month?: number;
  }): Promise<(Invoice & { engagement?: Engagement & { client?: Client } })[]>;
  getInvoice(id: string): Promise<(Invoice & { engagement?: Engagement & { client?: Client } }) | undefined>;
  getInvoicesByEngagement(engagementId: string): Promise<Invoice[]>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice | undefined>;
  setInvoiceReadyForFinance(id: string, ready: boolean): Promise<Invoice | undefined>;
  setInvoiceFinanceProcessed(id: string, processed: boolean, userId?: string): Promise<Invoice | undefined>;
  generateInvoiceNumber(): Promise<string>;
  getInvoiceSummary(filters?: { year?: number; quarter?: number; month?: number }): Promise<{
    pendingRevenue: number;
    totalRevenue: number;
    activeCount: number;
    archivedCount: number;
  }>;

  // Feedback Surveys
  getFeedbackSurveys(): Promise<(FeedbackSurvey & { event?: ScheduledEvent & { engagement?: Engagement & { client?: Client } }; trainer?: User })[]>;
  getFeedbackSurvey(id: string): Promise<(FeedbackSurvey & { event?: ScheduledEvent & { engagement?: Engagement & { client?: Client } }; trainer?: User }) | undefined>;
  getFeedbackSurveyByEvent(eventId: string): Promise<FeedbackSurvey | undefined>;
  createFeedbackSurvey(survey: InsertFeedbackSurvey): Promise<FeedbackSurvey>;
  updateFeedbackSurvey(id: string, survey: Partial<InsertFeedbackSurvey>): Promise<FeedbackSurvey | undefined>;
  deleteFeedbackSurvey(id: string): Promise<boolean>;

  // Survey Responses
  getSurveyResponses(surveyId: string): Promise<SurveyResponse[]>;
  createSurveyResponse(response: InsertSurveyResponse): Promise<SurveyResponse>;
  deleteSurveyResponse(id: string): Promise<boolean>;

  // Improvement Items
  getImprovementItems(filters?: { surveyId?: string; engagementId?: string; status?: string }): Promise<(ImprovementItem & { owner?: User })[]>;
  createImprovementItem(item: InsertImprovementItem): Promise<ImprovementItem>;
  updateImprovementItem(id: string, item: Partial<InsertImprovementItem>): Promise<ImprovementItem | undefined>;
  deleteImprovementItem(id: string): Promise<boolean>;

  // Feedback Statistics
  getFeedbackStats(): Promise<{
    averageNps: number;
    averageSatisfaction: number;
    totalResponses: number;
    totalParticipants: number;
    responseRate: number;
    recommendationRate: number;
  }>;

  // Audit Logs
  getAuditLogs(filters?: { userId?: string; action?: string; objectType?: string; limit?: number }): Promise<AuditLog[]>;
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;

  // User Security
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  incrementFailedLoginAttempts(userId: string): Promise<void>;
  resetFailedLoginAttempts(userId: string): Promise<void>;
  lockUserAccount(userId: string, until: Date): Promise<void>;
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

  async getEngagementCostsTotal(engagementId: string): Promise<{ total: number; costs: EngagementCost[] }> {
    const costs = await this.getEngagementCosts(engagementId);
    const total = costs.reduce((sum, cost) => {
      const amount = parseFloat(cost.amount || "0");
      const quantity = cost.quantity || 1;
      return sum + (amount * quantity);
    }, 0);
    return { total, costs };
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

  // Invoicing methods
  async getInvoices(filters?: { 
    includeArchived?: boolean; 
    year?: number; 
    quarter?: number; 
    month?: number;
  }): Promise<(Invoice & { engagement?: Engagement & { client?: Client } })[]> {
    const conditions = [];
    
    // By default, exclude archived (financeProcessed = true) invoices
    if (!filters?.includeArchived) {
      conditions.push(eq(invoices.financeProcessed, false));
    }

    // Filter by year, quarter, month based on invoiceDate
    if (filters?.year) {
      const startOfYear = new Date(filters.year, 0, 1);
      const endOfYear = new Date(filters.year + 1, 0, 1);
      conditions.push(gte(invoices.invoiceDate, startOfYear));
      conditions.push(lte(invoices.invoiceDate, endOfYear));
    }

    if (filters?.quarter && filters?.year) {
      const startMonth = (filters.quarter - 1) * 3;
      const startOfQuarter = new Date(filters.year, startMonth, 1);
      const endOfQuarter = new Date(filters.year, startMonth + 3, 1);
      conditions.push(gte(invoices.invoiceDate, startOfQuarter));
      conditions.push(lte(invoices.invoiceDate, endOfQuarter));
    }

    if (filters?.month && filters?.year) {
      const startOfMonth = new Date(filters.year, filters.month - 1, 1);
      const endOfMonth = new Date(filters.year, filters.month, 1);
      conditions.push(gte(invoices.invoiceDate, startOfMonth));
      conditions.push(lte(invoices.invoiceDate, endOfMonth));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const results = await db
      .select()
      .from(invoices)
      .leftJoin(engagements, eq(invoices.engagementId, engagements.id))
      .leftJoin(clients, eq(engagements.clientId, clients.id))
      .where(whereClause)
      .orderBy(desc(invoices.invoiceDate));

    return results.map(row => ({
      ...row.invoices,
      engagement: row.engagements ? {
        ...row.engagements,
        client: row.clients || undefined
      } : undefined
    }));
  }

  async getInvoice(id: string): Promise<(Invoice & { engagement?: Engagement & { client?: Client } }) | undefined> {
    const [result] = await db
      .select()
      .from(invoices)
      .leftJoin(engagements, eq(invoices.engagementId, engagements.id))
      .leftJoin(clients, eq(engagements.clientId, clients.id))
      .where(eq(invoices.id, id));

    if (!result) return undefined;

    return {
      ...result.invoices,
      engagement: result.engagements ? {
        ...result.engagements,
        client: result.clients || undefined
      } : undefined
    };
  }

  async getInvoicesByEngagement(engagementId: string): Promise<Invoice[]> {
    return db
      .select()
      .from(invoices)
      .where(eq(invoices.engagementId, engagementId))
      .orderBy(desc(invoices.invoiceDate));
  }

  async createInvoice(invoice: InsertInvoice): Promise<Invoice> {
    const invoiceNumber = await this.generateInvoiceNumber();
    const [created] = await db.insert(invoices).values({
      ...invoice,
      invoiceNumber
    }).returning();
    return created;
  }

  async updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const [updated] = await db
      .update(invoices)
      .set({ ...invoice, updatedAt: new Date() })
      .where(eq(invoices.id, id))
      .returning();
    return updated;
  }

  async setInvoiceReadyForFinance(id: string, ready: boolean): Promise<Invoice | undefined> {
    const [updated] = await db
      .update(invoices)
      .set({
        readyForFinance: ready,
        readyForFinanceAt: ready ? new Date() : null,
        updatedAt: new Date()
      })
      .where(eq(invoices.id, id))
      .returning();
    return updated;
  }

  async setInvoiceFinanceProcessed(id: string, processed: boolean, userId?: string): Promise<Invoice | undefined> {
    const [updated] = await db
      .update(invoices)
      .set({
        financeProcessed: processed,
        financeProcessedAt: processed ? new Date() : null,
        financeProcessedBy: processed ? (userId || null) : null,
        updatedAt: new Date()
      })
      .where(eq(invoices.id, id))
      .returning();
    return updated;
  }

  async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `INV-${year}-`;
    
    // Get the highest existing invoice number for this year
    const [latest] = await db
      .select({ invoiceNumber: invoices.invoiceNumber })
      .from(invoices)
      .where(like(invoices.invoiceNumber, `${prefix}%`))
      .orderBy(desc(invoices.invoiceNumber))
      .limit(1);

    let nextNumber = 1;
    if (latest) {
      const match = latest.invoiceNumber.match(/INV-\d{4}-(\d+)/);
      if (match) {
        nextNumber = parseInt(match[1], 10) + 1;
      }
    }

    return `${prefix}${nextNumber.toString().padStart(3, "0")}`;
  }

  async getInvoiceSummary(filters?: { year?: number; quarter?: number; month?: number }): Promise<{
    pendingRevenue: number;
    totalRevenue: number;
    activeCount: number;
    archivedCount: number;
  }> {
    const conditions = [];

    // Filter by period if specified
    if (filters?.year) {
      const startOfYear = new Date(filters.year, 0, 1);
      const endOfYear = new Date(filters.year + 1, 0, 1);
      conditions.push(gte(invoices.invoiceDate, startOfYear));
      conditions.push(lte(invoices.invoiceDate, endOfYear));
    }

    if (filters?.quarter && filters?.year) {
      const startMonth = (filters.quarter - 1) * 3;
      const startOfQuarter = new Date(filters.year, startMonth, 1);
      const endOfQuarter = new Date(filters.year, startMonth + 3, 1);
      conditions.push(gte(invoices.invoiceDate, startOfQuarter));
      conditions.push(lte(invoices.invoiceDate, endOfQuarter));
    }

    if (filters?.month && filters?.year) {
      const startOfMonth = new Date(filters.year, filters.month - 1, 1);
      const endOfMonth = new Date(filters.year, filters.month, 1);
      conditions.push(gte(invoices.invoiceDate, startOfMonth));
      conditions.push(lte(invoices.invoiceDate, endOfMonth));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const allInvoices = await db
      .select()
      .from(invoices)
      .where(whereClause);

    // Pending Revenue: readyForFinance = false AND financeProcessed = false
    const pendingRevenue = allInvoices
      .filter(inv => !inv.readyForFinance && !inv.financeProcessed)
      .reduce((sum, inv) => sum + parseFloat(inv.amount || "0"), 0);

    // Total Revenue: readyForFinance = true (regardless of financeProcessed)
    const totalRevenue = allInvoices
      .filter(inv => inv.readyForFinance)
      .reduce((sum, inv) => sum + parseFloat(inv.amount || "0"), 0);

    // Active: not financeProcessed
    const activeCount = allInvoices.filter(inv => !inv.financeProcessed).length;

    // Archived: financeProcessed = true
    const archivedCount = allInvoices.filter(inv => inv.financeProcessed).length;

    return {
      pendingRevenue,
      totalRevenue,
      activeCount,
      archivedCount
    };
  }

  // Feedback Surveys
  async getFeedbackSurveys(): Promise<(FeedbackSurvey & { event?: ScheduledEvent & { engagement?: Engagement & { client?: Client } }; trainer?: User })[]> {
    const surveys = await db.select().from(feedbackSurveys).orderBy(desc(feedbackSurveys.createdAt));
    
    const result = await Promise.all(surveys.map(async (survey) => {
      const [event] = await db.select().from(scheduledEvents).where(eq(scheduledEvents.id, survey.eventId));
      if (!event) return { ...survey, event: undefined, trainer: undefined };
      
      const [engagement] = await db.select().from(engagements).where(eq(engagements.id, event.engagementId));
      const [client] = engagement ? await db.select().from(clients).where(eq(clients.id, engagement.clientId)) : [undefined];
      const [trainer] = event.trainerId ? await db.select().from(users).where(eq(users.id, event.trainerId)) : [undefined];
      
      return {
        ...survey,
        event: {
          ...event,
          engagement: engagement ? { ...engagement, client } : undefined
        },
        trainer
      };
    }));
    
    return result;
  }

  async getFeedbackSurvey(id: string): Promise<(FeedbackSurvey & { event?: ScheduledEvent & { engagement?: Engagement & { client?: Client } }; trainer?: User }) | undefined> {
    const [survey] = await db.select().from(feedbackSurveys).where(eq(feedbackSurveys.id, id));
    if (!survey) return undefined;
    
    const [event] = await db.select().from(scheduledEvents).where(eq(scheduledEvents.id, survey.eventId));
    if (!event) return { ...survey, event: undefined, trainer: undefined };
    
    const [engagement] = await db.select().from(engagements).where(eq(engagements.id, event.engagementId));
    const [client] = engagement ? await db.select().from(clients).where(eq(clients.id, engagement.clientId)) : [undefined];
    const [trainer] = event.trainerId ? await db.select().from(users).where(eq(users.id, event.trainerId)) : [undefined];
    
    return {
      ...survey,
      event: {
        ...event,
        engagement: engagement ? { ...engagement, client } : undefined
      },
      trainer
    };
  }

  async getFeedbackSurveyByEvent(eventId: string): Promise<FeedbackSurvey | undefined> {
    const [survey] = await db.select().from(feedbackSurveys).where(eq(feedbackSurveys.eventId, eventId));
    return survey;
  }

  async createFeedbackSurvey(survey: InsertFeedbackSurvey): Promise<FeedbackSurvey> {
    const [created] = await db.insert(feedbackSurveys).values(survey).returning();
    return created;
  }

  async updateFeedbackSurvey(id: string, survey: Partial<InsertFeedbackSurvey>): Promise<FeedbackSurvey | undefined> {
    const [updated] = await db
      .update(feedbackSurveys)
      .set({ ...survey, updatedAt: new Date() })
      .where(eq(feedbackSurveys.id, id))
      .returning();
    return updated;
  }

  async deleteFeedbackSurvey(id: string): Promise<boolean> {
    await db.delete(surveyResponses).where(eq(surveyResponses.surveyId, id));
    await db.delete(improvementItems).where(eq(improvementItems.surveyId, id));
    const result = await db.delete(feedbackSurveys).where(eq(feedbackSurveys.id, id));
    return result.rowCount > 0;
  }

  // Survey Responses
  async getSurveyResponses(surveyId: string): Promise<SurveyResponse[]> {
    return db.select().from(surveyResponses).where(eq(surveyResponses.surveyId, surveyId)).orderBy(desc(surveyResponses.submittedAt));
  }

  async createSurveyResponse(response: InsertSurveyResponse): Promise<SurveyResponse> {
    const [created] = await db.insert(surveyResponses).values(response).returning();
    return created;
  }

  async deleteSurveyResponse(id: string): Promise<boolean> {
    const result = await db.delete(surveyResponses).where(eq(surveyResponses.id, id));
    return result.rowCount > 0;
  }

  // Improvement Items
  async getImprovementItems(filters?: { surveyId?: string; engagementId?: string; status?: string }): Promise<(ImprovementItem & { owner?: User })[]> {
    const conditions = [];
    if (filters?.surveyId) conditions.push(eq(improvementItems.surveyId, filters.surveyId));
    if (filters?.engagementId) conditions.push(eq(improvementItems.engagementId, filters.engagementId));
    if (filters?.status) conditions.push(eq(improvementItems.status, filters.status));
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const items = await db.select().from(improvementItems).where(whereClause).orderBy(desc(improvementItems.createdAt));
    
    const result = await Promise.all(items.map(async (item) => {
      const [owner] = item.ownerId ? await db.select().from(users).where(eq(users.id, item.ownerId)) : [undefined];
      return { ...item, owner };
    }));
    
    return result;
  }

  async createImprovementItem(item: InsertImprovementItem): Promise<ImprovementItem> {
    const [created] = await db.insert(improvementItems).values(item).returning();
    return created;
  }

  async updateImprovementItem(id: string, item: Partial<InsertImprovementItem>): Promise<ImprovementItem | undefined> {
    const [updated] = await db
      .update(improvementItems)
      .set({ ...item, updatedAt: new Date() })
      .where(eq(improvementItems.id, id))
      .returning();
    return updated;
  }

  async deleteImprovementItem(id: string): Promise<boolean> {
    const result = await db.delete(improvementItems).where(eq(improvementItems.id, id));
    return result.rowCount > 0;
  }

  // Feedback Statistics
  async getFeedbackStats(): Promise<{
    averageNps: number;
    averageSatisfaction: number;
    totalResponses: number;
    totalParticipants: number;
    responseRate: number;
    recommendationRate: number;
  }> {
    const surveys = await db.select().from(feedbackSurveys);
    const responses = await db.select().from(surveyResponses);
    
    const totalParticipants = surveys.reduce((sum, s) => sum + (s.totalParticipants || 0), 0);
    const totalResponses = surveys.reduce((sum, s) => sum + (s.respondents || 0), 0);
    const responseRate = totalParticipants > 0 ? Math.round((totalResponses / totalParticipants) * 100) : 0;
    
    const surveysWithNps = surveys.filter(s => s.npsScore !== null);
    const averageNps = surveysWithNps.length > 0 
      ? Math.round(surveysWithNps.reduce((sum, s) => sum + (s.npsScore || 0), 0) / surveysWithNps.length)
      : 0;
    
    const surveysWithSatisfaction = surveys.filter(s => s.participantSatisfaction !== null);
    const averageSatisfaction = surveysWithSatisfaction.length > 0
      ? Math.round((surveysWithSatisfaction.reduce((sum, s) => sum + (s.participantSatisfaction || 0), 0) / surveysWithSatisfaction.length) * 10) / 10
      : 0;
    
    const responsesWithRecommendation = responses.filter(r => r.wouldRecommend !== null);
    const recommendingResponses = responsesWithRecommendation.filter(r => r.wouldRecommend === true);
    const recommendationRate = responsesWithRecommendation.length > 0
      ? Math.round((recommendingResponses.length / responsesWithRecommendation.length) * 100)
      : 0;
    
    return {
      averageNps,
      averageSatisfaction,
      totalResponses,
      totalParticipants,
      responseRate,
      recommendationRate
    };
  }

  // Audit Logs
  async getAuditLogs(filters?: { userId?: string; action?: string; objectType?: string; limit?: number }): Promise<AuditLog[]> {
    const conditions = [];
    if (filters?.userId) conditions.push(eq(auditLogs.userId, filters.userId));
    if (filters?.action) conditions.push(eq(auditLogs.action, filters.action));
    if (filters?.objectType) conditions.push(eq(auditLogs.objectType, filters.objectType));
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const limit = filters?.limit || 100;
    
    return db.select()
      .from(auditLogs)
      .where(whereClause)
      .orderBy(desc(auditLogs.timestamp))
      .limit(limit);
  }

  async createAuditLog(log: InsertAuditLog): Promise<AuditLog> {
    const [created] = await db.insert(auditLogs).values(log).returning();
    return created;
  }

  // User Security
  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async incrementFailedLoginAttempts(userId: string): Promise<void> {
    await db.update(users)
      .set({ 
        failedLoginAttempts: sql`COALESCE(failed_login_attempts, 0) + 1` 
      })
      .where(eq(users.id, userId));
  }

  async resetFailedLoginAttempts(userId: string): Promise<void> {
    await db.update(users)
      .set({ failedLoginAttempts: 0 })
      .where(eq(users.id, userId));
  }

  async lockUserAccount(userId: string, until: Date): Promise<void> {
    await db.update(users)
      .set({ lockedUntil: until })
      .where(eq(users.id, userId));
  }
}

export const storage = new DatabaseStorage();

import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userRoleEnum = z.enum(["admin", "training_manager", "trainer", "finance"]);
export type UserRole = z.infer<typeof userRoleEnum>;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("trainer"),
  status: text("status").notNull().default("active"),
  mfaEnabled: boolean("mfa_enabled").default(false),
  mfaSecret: text("mfa_secret"),
  lastLoginAt: timestamp("last_login_at"),
  failedLoginAttempts: integer("failed_login_attempts").default(0),
  lockedUntil: timestamp("locked_until"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  passwordHash: true,
  email: true,
  name: true,
  role: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const clients = pgTable("clients", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  address: text("address"),
  notes: text("notes"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertClientSchema = createInsertSchema(clients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertClient = z.infer<typeof insertClientSchema>;
export type Client = typeof clients.$inferSelect;

export const engagementStatusEnum = z.enum([
  "inquiry",
  "processing",
  "scheduled",
  "tentative",
  "in_progress",
  "completed",
  "cancelled",
  "archived"
]);
export type EngagementStatus = z.infer<typeof engagementStatusEnum>;

export const deliveryModeEnum = z.enum(["virtual", "onsite", "hybrid"]);
export type DeliveryMode = z.infer<typeof deliveryModeEnum>;

export const engagements = pgTable("engagements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  requestNumber: text("request_number").notNull().unique(),
  emailAlias: text("email_alias").unique(),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("inquiry"),
  deliveryMode: text("delivery_mode").notNull().default("virtual"),
  preferredStartDate: timestamp("preferred_start_date"),
  preferredEndDate: timestamp("preferred_end_date"),
  confirmedDate: timestamp("confirmed_date"),
  duration: text("duration"),
  participantCount: integer("participant_count"),
  objectives: text("objectives"),
  notes: text("notes"),
  isCustomized: boolean("is_customized").default(false),
  customizationNotes: text("customization_notes"),
  managerId: varchar("manager_id").references(() => users.id),
  trainerId: varchar("trainer_id").references(() => users.id),
  proposalDueDate: timestamp("proposal_due_date"),
  sowDueDate: timestamp("sow_due_date"),
  curriculumDueDate: timestamp("curriculum_due_date"),
  materialsDueDate: timestamp("materials_due_date"),
  runOfShowDueDate: timestamp("run_of_show_due_date"),
  scopingCallDate: timestamp("scoping_call_date"),
  invoiceReady: boolean("invoice_ready").default(false),
  lastActivityAt: timestamp("last_activity_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEngagementSchema = createInsertSchema(engagements).omit({
  id: true,
  requestNumber: true,
  emailAlias: true,
  createdAt: true,
  updatedAt: true,
  lastActivityAt: true,
});

export type InsertEngagement = z.infer<typeof insertEngagementSchema>;
export type Engagement = typeof engagements.$inferSelect;

export const eventStatusEnum = z.enum(["tentative", "confirmed", "completed", "cancelled"]);
export type EventStatus = z.infer<typeof eventStatusEnum>;

export const scheduledEvents = pgTable("scheduled_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  engagementId: varchar("engagement_id").notNull().references(() => engagements.id),
  title: text("title").notNull(),
  date: timestamp("date").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time").notNull(),
  mode: text("mode").notNull().default("virtual"),
  location: text("location"),
  zoomLink: text("zoom_link"),
  instructorId: varchar("instructor_id").references(() => users.id),
  status: text("status").notNull().default("tentative"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertScheduledEventSchema = createInsertSchema(scheduledEvents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertScheduledEvent = z.infer<typeof insertScheduledEventSchema>;
export type ScheduledEvent = typeof scheduledEvents.$inferSelect;

export const communicationTypeEnum = z.enum(["email", "call", "note"]);
export type CommunicationType = z.infer<typeof communicationTypeEnum>;

export const communications = pgTable("communications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  engagementId: varchar("engagement_id").references(() => engagements.id),
  isGeneral: boolean("is_general").default(false),
  type: text("type").notNull().default("note"),
  senderId: varchar("sender_id").references(() => users.id),
  senderName: text("sender_name"),
  senderEmail: text("sender_email"),
  recipients: text("recipients"),
  subject: text("subject"),
  body: text("body").notNull(),
  attachments: jsonb("attachments"),
  tags: text("tags").array(),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCommunicationSchema = createInsertSchema(communications).omit({
  id: true,
  createdAt: true,
});

export type InsertCommunication = z.infer<typeof insertCommunicationSchema>;
export type Communication = typeof communications.$inferSelect;

export const documentTypeEnum = z.enum([
  "proposal",
  "sow",
  "run_of_show",
  "courseware",
  "outline",
  "other"
]);
export type DocumentType = z.infer<typeof documentTypeEnum>;

export const documentStatusEnum = z.enum(["draft", "pending", "signed", "final"]);
export type DocumentStatus = z.infer<typeof documentStatusEnum>;

export const engagementDocuments = pgTable("engagement_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  engagementId: varchar("engagement_id").notNull().references(() => engagements.id),
  type: text("type").notNull(),
  title: text("title").notNull(),
  url: text("url"),
  fileKey: text("file_key"),
  status: text("status").notNull().default("draft"),
  version: text("version").default("1.0"),
  notes: text("notes"),
  uploadedById: varchar("uploaded_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEngagementDocumentSchema = createInsertSchema(engagementDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertEngagementDocument = z.infer<typeof insertEngagementDocumentSchema>;
export type EngagementDocument = typeof engagementDocuments.$inferSelect;

export const templates = pgTable("templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  url: text("url"),
  fileKey: text("file_key"),
  isDefault: boolean("is_default").default(false),
  createdById: varchar("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTemplateSchema = createInsertSchema(templates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertTemplate = z.infer<typeof insertTemplateSchema>;
export type Template = typeof templates.$inferSelect;

export const invoiceStatusEnum = z.enum(["draft", "sent_to_finance", "invoiced", "paid", "overdue"]);
export type InvoiceStatus = z.infer<typeof invoiceStatusEnum>;

export const invoices = pgTable("invoices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  invoiceNumber: text("invoice_number").notNull().unique(),
  engagementId: varchar("engagement_id").notNull().references(() => engagements.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("draft"),
  issueDate: timestamp("issue_date").defaultNow(),
  dueDate: timestamp("due_date"),
  sentToFinanceAt: timestamp("sent_to_finance_at"),
  financeActionTakenAt: timestamp("finance_action_taken_at"),
  financeActionBy: varchar("finance_action_by").references(() => users.id),
  financeNotes: text("finance_notes"),
  paidDate: timestamp("paid_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertInvoiceSchema = createInsertSchema(invoices).omit({
  id: true,
  invoiceNumber: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertInvoice = z.infer<typeof insertInvoiceSchema>;
export type Invoice = typeof invoices.$inferSelect;

export const feedbackSurveys = pgTable("feedback_surveys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull().references(() => scheduledEvents.id),
  surveyLink: text("survey_link"),
  surveyProvider: text("survey_provider"),
  npsScore: integer("nps_score"),
  participantSatisfaction: integer("participant_satisfaction"),
  sponsorSatisfaction: integer("sponsor_satisfaction"),
  respondents: integer("respondents").default(0),
  totalParticipants: integer("total_participants").default(0),
  summaryNotes: text("summary_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertFeedbackSurveySchema = createInsertSchema(feedbackSurveys).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertFeedbackSurvey = z.infer<typeof insertFeedbackSurveySchema>;
export type FeedbackSurvey = typeof feedbackSurveys.$inferSelect;

export const surveyResponses = pgTable("survey_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  surveyId: varchar("survey_id").notNull().references(() => feedbackSurveys.id),
  respondentName: text("respondent_name"),
  respondentEmail: text("respondent_email"),
  overallRating: integer("overall_rating"),
  contentRating: integer("content_rating"),
  instructorRating: integer("instructor_rating"),
  wouldRecommend: boolean("would_recommend"),
  comments: text("comments"),
  improvements: text("improvements"),
  rawData: jsonb("raw_data"),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

export const insertSurveyResponseSchema = createInsertSchema(surveyResponses).omit({
  id: true,
});

export type InsertSurveyResponse = z.infer<typeof insertSurveyResponseSchema>;
export type SurveyResponse = typeof surveyResponses.$inferSelect;

export const checklistItemStatusEnum = z.enum(["not_started", "ordered", "shipped", "completed"]);
export type ChecklistItemStatus = z.infer<typeof checklistItemStatusEnum>;

export const checklistItemCategoryEnum = z.enum(["materials", "logistics", "shipping", "print", "other"]);
export type ChecklistItemCategory = z.infer<typeof checklistItemCategoryEnum>;

export const checklistItems = pgTable("checklist_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  engagementId: varchar("engagement_id").notNull().references(() => engagements.id),
  name: text("name").notNull(),
  category: text("category").notNull().default("materials"),
  status: text("status").notNull().default("not_started"),
  comments: text("comments"),
  updatedById: varchar("updated_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertChecklistItemSchema = createInsertSchema(checklistItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertChecklistItem = z.infer<typeof insertChecklistItemSchema>;
export type ChecklistItem = typeof checklistItems.$inferSelect;

export const improvementItems = pgTable("improvement_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  surveyId: varchar("survey_id").references(() => feedbackSurveys.id),
  engagementId: varchar("engagement_id").references(() => engagements.id),
  description: text("description").notNull(),
  category: text("category"),
  status: text("status").notNull().default("open"),
  ownerId: varchar("owner_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertImprovementItemSchema = createInsertSchema(improvementItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertImprovementItem = z.infer<typeof insertImprovementItemSchema>;
export type ImprovementItem = typeof improvementItems.$inferSelect;

export const auditActionEnum = z.enum([
  "login",
  "logout",
  "create",
  "update",
  "delete",
  "view",
  "export",
  "upload"
]);
export type AuditAction = z.infer<typeof auditActionEnum>;

export const auditOutcomeEnum = z.enum(["success", "failure", "denied"]);
export type AuditOutcome = z.infer<typeof auditOutcomeEnum>;

export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  userName: text("user_name"),
  userRole: text("user_role"),
  action: text("action").notNull(),
  objectType: text("object_type").notNull(),
  objectId: varchar("object_id"),
  objectName: text("object_name"),
  outcome: text("outcome").notNull().default("success"),
  ipAddress: text("ip_address"),
  details: text("details"),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  timestamp: true,
});

export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;
export type AuditLog = typeof auditLogs.$inferSelect;

export const appSettings = pgTable("app_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updated_at").defaultNow(),
  updatedById: varchar("updated_by_id").references(() => users.id),
});

export const insertAppSettingSchema = createInsertSchema(appSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertAppSetting = z.infer<typeof insertAppSettingSchema>;
export type AppSetting = typeof appSettings.$inferSelect;

export const clientDocuments = pgTable("client_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  clientId: varchar("client_id").notNull().references(() => clients.id),
  title: text("title").notNull(),
  type: text("type").notNull().default("document"),
  url: text("url"),
  fileKey: text("file_key"),
  description: text("description"),
  uploadedById: varchar("uploaded_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertClientDocumentSchema = createInsertSchema(clientDocuments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertClientDocument = z.infer<typeof insertClientDocumentSchema>;
export type ClientDocument = typeof clientDocuments.$inferSelect;

export const trainerAvailability = pgTable("trainer_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trainerId: varchar("trainer_id").notNull().references(() => users.id),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  type: text("type").notNull().default("blocked"),
  reason: text("reason"),
  isRecurring: boolean("is_recurring").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTrainerAvailabilitySchema = createInsertSchema(trainerAvailability).omit({
  id: true,
  createdAt: true,
});

export type InsertTrainerAvailability = z.infer<typeof insertTrainerAvailabilitySchema>;
export type TrainerAvailability = typeof trainerAvailability.$inferSelect;

export const engagementCosts = pgTable("engagement_costs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  engagementId: varchar("engagement_id").notNull().references(() => engagements.id),
  description: text("description").notNull(),
  category: text("category").notNull().default("training"),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  quantity: integer("quantity").default(1),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }),
  notes: text("notes"),
  addedById: varchar("added_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEngagementCostSchema = createInsertSchema(engagementCosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertEngagementCost = z.infer<typeof insertEngagementCostSchema>;
export type EngagementCost = typeof engagementCosts.$inferSelect;

// Attendees for training sessions
export const attendees = pgTable("attendees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  engagementId: varchar("engagement_id").notNull().references(() => engagements.id),
  name: text("name").notNull(),
  email: text("email"),
  position: text("position"),
  status: text("status").notNull().default("registered"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAttendeeSchema = createInsertSchema(attendees).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAttendee = z.infer<typeof insertAttendeeSchema>;
export type Attendee = typeof attendees.$inferSelect;

// Configurable cost categories
export const costCategories = pgTable("cost_categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  isActive: boolean("is_active").default(true),
  createdById: varchar("created_by_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCostCategorySchema = createInsertSchema(costCategories).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCostCategory = z.infer<typeof insertCostCategorySchema>;
export type CostCategory = typeof costCategories.$inferSelect;

// System settings for application-wide configuration
export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timezone: text("timezone").notNull().default("UTC"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSystemSettingsSchema = createInsertSchema(systemSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertSystemSettings = z.infer<typeof insertSystemSettingsSchema>;
export type SystemSettings = typeof systemSettings.$inferSelect;

// Engagement emails for inbound email filing
export const emailDirectionEnum = z.enum(["inbound", "outbound"]);
export type EmailDirection = z.infer<typeof emailDirectionEnum>;

export const engagementEmails = pgTable("engagement_emails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  engagementId: varchar("engagement_id").notNull().references(() => engagements.id),
  messageId: text("message_id").unique(),
  direction: text("direction").notNull().default("inbound"),
  fromEmail: text("from_email").notNull(),
  fromName: text("from_name"),
  toEmails: text("to_emails"),
  ccEmails: text("cc_emails"),
  bccEmails: text("bcc_emails"),
  subject: text("subject"),
  bodyText: text("body_text"),
  bodyHtml: text("body_html"),
  attachments: jsonb("attachments"),
  receivedAt: timestamp("received_at").defaultNow(),
  processedAt: timestamp("processed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertEngagementEmailSchema = createInsertSchema(engagementEmails).omit({
  id: true,
  createdAt: true,
});

export type InsertEngagementEmail = z.infer<typeof insertEngagementEmailSchema>;
export type EngagementEmail = typeof engagementEmails.$inferSelect;

// Unassigned emails bucket for emails that couldn't be matched
export const unassignedEmails = pgTable("unassigned_emails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  messageId: text("message_id").unique(),
  toEmail: text("to_email"),
  fromEmail: text("from_email").notNull(),
  fromName: text("from_name"),
  subject: text("subject"),
  bodyText: text("body_text"),
  bodyHtml: text("body_html"),
  attachments: jsonb("attachments"),
  receivedAt: timestamp("received_at").defaultNow(),
  processedAt: timestamp("processed_at").defaultNow(),
  reason: text("reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUnassignedEmailSchema = createInsertSchema(unassignedEmails).omit({
  id: true,
  createdAt: true,
});

export type InsertUnassignedEmail = z.infer<typeof insertUnassignedEmailSchema>;
export type UnassignedEmail = typeof unassignedEmails.$inferSelect;

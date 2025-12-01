import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertEngagementSchema,
  insertClientSchema,
  insertClientDocumentSchema,
  insertCommunicationSchema,
  insertEngagementCostSchema,
  insertEngagementDocumentSchema,
  insertTrainerAvailabilitySchema,
  insertScheduledEventSchema,
  insertChecklistItemSchema,
  insertUserSchema,
  insertAttendeeSchema,
  insertCostCategorySchema,
  insertSystemSettingsSchema,
  insertInvoiceSchema,
  insertFeedbackSurveySchema,
  insertSurveyResponseSchema,
  insertImprovementItemSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Clients API
  app.get("/api/clients", async (req: Request, res: Response) => {
    try {
      const clients = await storage.getClients();
      res.json(clients);
    } catch (error) {
      console.error("Error fetching clients:", error);
      res.status(500).json({ error: "Failed to fetch clients" });
    }
  });

  app.get("/api/clients/:id", async (req: Request, res: Response) => {
    try {
      const client = await storage.getClient(req.params.id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      console.error("Error fetching client:", error);
      res.status(500).json({ error: "Failed to fetch client" });
    }
  });

  app.post("/api/clients", async (req: Request, res: Response) => {
    try {
      const parsed = insertClientSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid client data", details: parsed.error.errors });
      }
      const client = await storage.createClient(parsed.data);
      res.status(201).json(client);
    } catch (error) {
      console.error("Error creating client:", error);
      res.status(500).json({ error: "Failed to create client" });
    }
  });

  app.put("/api/clients/:id", async (req: Request, res: Response) => {
    try {
      const client = await storage.updateClient(req.params.id, req.body);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      console.error("Error updating client:", error);
      res.status(500).json({ error: "Failed to update client" });
    }
  });

  // Engagements (Training Requests) API
  app.get("/api/engagements", async (req: Request, res: Response) => {
    try {
      const { status, search } = req.query;
      const filters = {
        status: status as string | undefined,
        search: search as string | undefined,
      };
      const engagements = await storage.getEngagements(filters);
      res.json(engagements);
    } catch (error) {
      console.error("Error fetching engagements:", error);
      res.status(500).json({ error: "Failed to fetch engagements" });
    }
  });

  app.get("/api/engagements/:id", async (req: Request, res: Response) => {
    try {
      const engagement = await storage.getEngagement(req.params.id);
      if (!engagement) {
        return res.status(404).json({ error: "Engagement not found" });
      }
      res.json(engagement);
    } catch (error) {
      console.error("Error fetching engagement:", error);
      res.status(500).json({ error: "Failed to fetch engagement" });
    }
  });

  app.get("/api/clients/:clientId/engagements", async (req: Request, res: Response) => {
    try {
      const engagements = await storage.getEngagementsByClient(req.params.clientId);
      res.json(engagements);
    } catch (error) {
      console.error("Error fetching client engagements:", error);
      res.status(500).json({ error: "Failed to fetch client engagements" });
    }
  });

  app.post("/api/engagements", async (req: Request, res: Response) => {
    try {
      const body = { ...req.body };
      if (body.preferredStartDate && typeof body.preferredStartDate === 'string') {
        body.preferredStartDate = new Date(body.preferredStartDate);
      }
      if (body.preferredEndDate && typeof body.preferredEndDate === 'string') {
        body.preferredEndDate = new Date(body.preferredEndDate);
      }
      
      const parsed = insertEngagementSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid engagement data", details: parsed.error.errors });
      }
      const engagement = await storage.createEngagement(parsed.data);
      
      if (engagement.clientId) {
        await storage.updateClientStatus(engagement.clientId);
      }
      
      res.status(201).json(engagement);
    } catch (error) {
      console.error("Error creating engagement:", error);
      res.status(500).json({ error: "Failed to create engagement" });
    }
  });

  app.put("/api/engagements/:id", async (req: Request, res: Response) => {
    try {
      const dateFields = [
        'scopingCallDate', 'proposalDueDate', 'sowDueDate', 'outlineDueDate',
        'materialsDueDate', 'runOfShowDueDate', 'curriculumDueDate',
        'preferredStartDate', 'preferredEndDate', 'confirmedDate'
      ];
      const processedBody = { ...req.body };
      for (const field of dateFields) {
        if (processedBody[field] && typeof processedBody[field] === 'string') {
          processedBody[field] = new Date(processedBody[field]);
        }
      }
      const engagement = await storage.updateEngagement(req.params.id, processedBody);
      if (!engagement) {
        return res.status(404).json({ error: "Engagement not found" });
      }
      
      if (engagement.clientId) {
        await storage.updateClientStatus(engagement.clientId);
      }
      
      res.json(engagement);
    } catch (error) {
      console.error("Error updating engagement:", error);
      res.status(500).json({ error: "Failed to update engagement" });
    }
  });

  app.delete("/api/engagements/:id", async (req: Request, res: Response) => {
    try {
      const existingEngagement = await storage.getEngagement(req.params.id);
      const deleted = await storage.deleteEngagement(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Engagement not found" });
      }
      
      if (existingEngagement?.clientId) {
        await storage.updateClientStatus(existingEngagement.clientId);
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting engagement:", error);
      res.status(500).json({ error: "Failed to delete engagement" });
    }
  });

  // Scheduled Events API
  app.get("/api/scheduled-events", async (req: Request, res: Response) => {
    try {
      const events = await storage.getScheduledEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching scheduled events:", error);
      res.status(500).json({ error: "Failed to fetch scheduled events" });
    }
  });

  app.get("/api/engagements/:engagementId/events", async (req: Request, res: Response) => {
    try {
      const events = await storage.getScheduledEventsByEngagement(req.params.engagementId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching engagement events:", error);
      res.status(500).json({ error: "Failed to fetch engagement events" });
    }
  });

  app.post("/api/engagements/:engagementId/events", async (req: Request, res: Response) => {
    try {
      let parsedDate: Date | undefined;
      if (req.body.date) {
        const dateStr = req.body.date;
        if (dateStr.includes('T')) {
          parsedDate = new Date(dateStr);
        } else {
          parsedDate = new Date(dateStr + 'T12:00:00');
        }
      }
      const body = {
        ...req.body,
        engagementId: req.params.engagementId,
        date: parsedDate,
      };
      const parsed = insertScheduledEventSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid event data", details: parsed.error.errors });
      }
      const event = await storage.createScheduledEvent(parsed.data);
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating scheduled event:", error);
      res.status(500).json({ error: "Failed to create scheduled event" });
    }
  });

  app.delete("/api/events/:eventId", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteScheduledEvent(req.params.eventId);
      if (!deleted) {
        return res.status(404).json({ error: "Scheduled event not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting scheduled event:", error);
      res.status(500).json({ error: "Failed to delete scheduled event" });
    }
  });

  // Checklist Items API
  app.get("/api/engagements/:engagementId/checklist", async (req: Request, res: Response) => {
    try {
      const items = await storage.getChecklistItems(req.params.engagementId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching checklist items:", error);
      res.status(500).json({ error: "Failed to fetch checklist items" });
    }
  });

  app.post("/api/engagements/:engagementId/checklist", async (req: Request, res: Response) => {
    try {
      const parsed = insertChecklistItemSchema.safeParse({
        ...req.body,
        engagementId: req.params.engagementId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid checklist item data", details: parsed.error.errors });
      }
      const item = await storage.createChecklistItem(parsed.data);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating checklist item:", error);
      res.status(500).json({ error: "Failed to create checklist item" });
    }
  });

  app.put("/api/checklist/:id", async (req: Request, res: Response) => {
    try {
      const item = await storage.updateChecklistItem(req.params.id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Checklist item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error updating checklist item:", error);
      res.status(500).json({ error: "Failed to update checklist item" });
    }
  });

  app.delete("/api/checklist/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteChecklistItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Checklist item not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting checklist item:", error);
      res.status(500).json({ error: "Failed to delete checklist item" });
    }
  });

  // Users/Trainers API
  app.get("/api/users", async (req: Request, res: Response) => {
    try {
      const users = await storage.getUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.post("/api/users", async (req: Request, res: Response) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid user data", details: parsed.error.errors });
      }
      const user = await storage.createUser(parsed.data);
      res.status(201).json(user);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.get("/api/trainers", async (req: Request, res: Response) => {
    try {
      const trainers = await storage.getTrainers();
      res.json(trainers);
    } catch (error) {
      console.error("Error fetching trainers:", error);
      res.status(500).json({ error: "Failed to fetch trainers" });
    }
  });

  // Active Clients API
  app.get("/api/clients/active", async (req: Request, res: Response) => {
    try {
      const clients = await storage.getActiveClients();
      res.json(clients);
    } catch (error) {
      console.error("Error fetching active clients:", error);
      res.status(500).json({ error: "Failed to fetch active clients" });
    }
  });

  // Client Documents API
  app.get("/api/clients/:clientId/documents", async (req: Request, res: Response) => {
    try {
      const documents = await storage.getClientDocuments(req.params.clientId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching client documents:", error);
      res.status(500).json({ error: "Failed to fetch client documents" });
    }
  });

  app.post("/api/clients/:clientId/documents", async (req: Request, res: Response) => {
    try {
      const parsed = insertClientDocumentSchema.safeParse({
        ...req.body,
        clientId: req.params.clientId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid document data", details: parsed.error.errors });
      }
      const document = await storage.createClientDocument(parsed.data);
      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating client document:", error);
      res.status(500).json({ error: "Failed to create client document" });
    }
  });

  app.delete("/api/documents/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteClientDocument(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Communications API
  app.get("/api/engagements/:engagementId/communications", async (req: Request, res: Response) => {
    try {
      const communications = await storage.getCommunicationsByEngagement(req.params.engagementId);
      res.json(communications);
    } catch (error) {
      console.error("Error fetching communications:", error);
      res.status(500).json({ error: "Failed to fetch communications" });
    }
  });

  app.post("/api/engagements/:engagementId/communications", async (req: Request, res: Response) => {
    try {
      const parsed = insertCommunicationSchema.safeParse({
        ...req.body,
        engagementId: req.params.engagementId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid communication data", details: parsed.error.errors });
      }
      const communication = await storage.createCommunication(parsed.data);
      res.status(201).json(communication);
    } catch (error) {
      console.error("Error creating communication:", error);
      res.status(500).json({ error: "Failed to create communication" });
    }
  });

  // Engagement Costs API
  app.get("/api/engagements/:engagementId/costs", async (req: Request, res: Response) => {
    try {
      const costs = await storage.getEngagementCosts(req.params.engagementId);
      res.json(costs);
    } catch (error) {
      console.error("Error fetching engagement costs:", error);
      res.status(500).json({ error: "Failed to fetch engagement costs" });
    }
  });

  app.get("/api/engagements/:engagementId/costs/total", async (req: Request, res: Response) => {
    try {
      const result = await storage.getEngagementCostsTotal(req.params.engagementId);
      res.json(result);
    } catch (error) {
      console.error("Error fetching engagement costs total:", error);
      res.status(500).json({ error: "Failed to fetch engagement costs total" });
    }
  });

  app.post("/api/engagements/:engagementId/costs", async (req: Request, res: Response) => {
    try {
      const parsed = insertEngagementCostSchema.safeParse({
        ...req.body,
        engagementId: req.params.engagementId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid cost data", details: parsed.error.errors });
      }
      const cost = await storage.createEngagementCost(parsed.data);
      res.status(201).json(cost);
    } catch (error) {
      console.error("Error creating engagement cost:", error);
      res.status(500).json({ error: "Failed to create engagement cost" });
    }
  });

  app.put("/api/costs/:id", async (req: Request, res: Response) => {
    try {
      const cost = await storage.updateEngagementCost(req.params.id, req.body);
      if (!cost) {
        return res.status(404).json({ error: "Cost not found" });
      }
      res.json(cost);
    } catch (error) {
      console.error("Error updating cost:", error);
      res.status(500).json({ error: "Failed to update cost" });
    }
  });

  app.delete("/api/costs/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteEngagementCost(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Cost not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting cost:", error);
      res.status(500).json({ error: "Failed to delete cost" });
    }
  });

  // Engagement Documents API
  app.get("/api/engagements/:engagementId/documents", async (req: Request, res: Response) => {
    try {
      const documents = await storage.getEngagementDocuments(req.params.engagementId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching engagement documents:", error);
      res.status(500).json({ error: "Failed to fetch engagement documents" });
    }
  });

  app.post("/api/engagements/:engagementId/documents", async (req: Request, res: Response) => {
    try {
      const parsed = insertEngagementDocumentSchema.safeParse({
        ...req.body,
        engagementId: req.params.engagementId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid document data", details: parsed.error.errors });
      }
      const document = await storage.createEngagementDocument(parsed.data);
      res.status(201).json(document);
    } catch (error) {
      console.error("Error creating engagement document:", error);
      res.status(500).json({ error: "Failed to create engagement document" });
    }
  });

  app.put("/api/documents/:id", async (req: Request, res: Response) => {
    try {
      const document = await storage.updateEngagementDocument(req.params.id, req.body);
      if (!document) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(document);
    } catch (error) {
      console.error("Error updating document:", error);
      res.status(500).json({ error: "Failed to update document" });
    }
  });

  app.delete("/api/documents/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteEngagementDocument(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Trainer Availability API
  app.get("/api/trainers/:trainerId/availability", async (req: Request, res: Response) => {
    try {
      const availability = await storage.getTrainerAvailability(req.params.trainerId);
      res.json(availability);
    } catch (error) {
      console.error("Error fetching trainer availability:", error);
      res.status(500).json({ error: "Failed to fetch trainer availability" });
    }
  });

  app.get("/api/trainers/:trainerId/events", async (req: Request, res: Response) => {
    try {
      const events = await storage.getScheduledEventsByTrainer(req.params.trainerId);
      res.json(events);
    } catch (error) {
      console.error("Error fetching trainer events:", error);
      res.status(500).json({ error: "Failed to fetch trainer events" });
    }
  });

  app.post("/api/trainers/:trainerId/availability", async (req: Request, res: Response) => {
    try {
      const parsed = insertTrainerAvailabilitySchema.safeParse({
        ...req.body,
        trainerId: req.params.trainerId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid availability data", details: parsed.error.errors });
      }
      const availability = await storage.createTrainerAvailability(parsed.data);
      res.status(201).json(availability);
    } catch (error) {
      console.error("Error creating trainer availability:", error);
      res.status(500).json({ error: "Failed to create trainer availability" });
    }
  });

  app.delete("/api/availability/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteTrainerAvailability(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Availability block not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting availability:", error);
      res.status(500).json({ error: "Failed to delete availability" });
    }
  });

  // Attendees API
  app.get("/api/engagements/:engagementId/attendees", async (req: Request, res: Response) => {
    try {
      const attendees = await storage.getAttendees(req.params.engagementId);
      res.json(attendees);
    } catch (error) {
      console.error("Error fetching attendees:", error);
      res.status(500).json({ error: "Failed to fetch attendees" });
    }
  });

  app.post("/api/engagements/:engagementId/attendees", async (req: Request, res: Response) => {
    try {
      const parsed = insertAttendeeSchema.safeParse({
        ...req.body,
        engagementId: req.params.engagementId,
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid attendee data", details: parsed.error.errors });
      }
      const attendee = await storage.createAttendee(parsed.data);
      res.status(201).json(attendee);
    } catch (error) {
      console.error("Error creating attendee:", error);
      res.status(500).json({ error: "Failed to create attendee" });
    }
  });

  app.post("/api/engagements/:engagementId/attendees/bulk", async (req: Request, res: Response) => {
    try {
      const { attendees: attendeeList } = req.body;
      if (!Array.isArray(attendeeList)) {
        return res.status(400).json({ error: "Expected an array of attendees" });
      }
      
      const parsedAttendees = attendeeList.map(a => ({
        ...a,
        engagementId: req.params.engagementId,
      }));
      
      const validatedAttendees = [];
      for (const attendee of parsedAttendees) {
        const parsed = insertAttendeeSchema.safeParse(attendee);
        if (!parsed.success) {
          return res.status(400).json({ error: "Invalid attendee data", details: parsed.error.errors });
        }
        validatedAttendees.push(parsed.data);
      }
      
      const createdAttendees = await storage.createAttendees(validatedAttendees);
      res.status(201).json(createdAttendees);
    } catch (error) {
      console.error("Error creating attendees in bulk:", error);
      res.status(500).json({ error: "Failed to create attendees" });
    }
  });

  app.put("/api/attendees/:id", async (req: Request, res: Response) => {
    try {
      const attendee = await storage.updateAttendee(req.params.id, req.body);
      if (!attendee) {
        return res.status(404).json({ error: "Attendee not found" });
      }
      res.json(attendee);
    } catch (error) {
      console.error("Error updating attendee:", error);
      res.status(500).json({ error: "Failed to update attendee" });
    }
  });

  app.delete("/api/attendees/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteAttendee(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Attendee not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting attendee:", error);
      res.status(500).json({ error: "Failed to delete attendee" });
    }
  });

  app.delete("/api/engagements/:engagementId/attendees", async (req: Request, res: Response) => {
    try {
      await storage.deleteAttendeesByEngagement(req.params.engagementId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting attendees:", error);
      res.status(500).json({ error: "Failed to delete attendees" });
    }
  });

  // Cost Categories API
  app.get("/api/cost-categories", async (req: Request, res: Response) => {
    try {
      const categories = await storage.getCostCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching cost categories:", error);
      res.status(500).json({ error: "Failed to fetch cost categories" });
    }
  });

  app.post("/api/cost-categories", async (req: Request, res: Response) => {
    try {
      const parsed = insertCostCategorySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid cost category data", details: parsed.error.errors });
      }
      const category = await storage.createCostCategory(parsed.data);
      res.status(201).json(category);
    } catch (error) {
      console.error("Error creating cost category:", error);
      res.status(500).json({ error: "Failed to create cost category" });
    }
  });

  app.put("/api/cost-categories/:id", async (req: Request, res: Response) => {
    try {
      const category = await storage.updateCostCategory(req.params.id, req.body);
      if (!category) {
        return res.status(404).json({ error: "Cost category not found" });
      }
      res.json(category);
    } catch (error) {
      console.error("Error updating cost category:", error);
      res.status(500).json({ error: "Failed to update cost category" });
    }
  });

  app.delete("/api/cost-categories/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteCostCategory(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Cost category not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting cost category:", error);
      res.status(500).json({ error: "Failed to delete cost category" });
    }
  });

  // Client Search API
  app.get("/api/clients/search", async (req: Request, res: Response) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.json([]);
      }
      const clients = await storage.searchClients(query);
      res.json(clients);
    } catch (error) {
      console.error("Error searching clients:", error);
      res.status(500).json({ error: "Failed to search clients" });
    }
  });

  // Update client status based on active engagements
  app.post("/api/clients/:id/update-status", async (req: Request, res: Response) => {
    try {
      const client = await storage.updateClientStatus(req.params.id);
      if (!client) {
        return res.status(404).json({ error: "Client not found" });
      }
      res.json(client);
    } catch (error) {
      console.error("Error updating client status:", error);
      res.status(500).json({ error: "Failed to update client status" });
    }
  });

  // System Settings API
  app.get("/api/settings", async (req: Request, res: Response) => {
    try {
      const settings = await storage.getSystemSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.put("/api/settings", async (req: Request, res: Response) => {
    try {
      const parsed = insertSystemSettingsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid settings data", details: parsed.error.errors });
      }
      const settings = await storage.updateSystemSettings(parsed.data);
      res.json(settings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // Email Filing API
  // Generate email alias for an engagement
  app.post("/api/engagements/:id/generate-email-alias", async (req: Request, res: Response) => {
    try {
      const emailAlias = await storage.generateEmailAlias(req.params.id);
      res.json({ emailAlias });
    } catch (error) {
      console.error("Error generating email alias:", error);
      res.status(500).json({ error: "Failed to generate email alias" });
    }
  });

  // Get emails for an engagement
  app.get("/api/engagements/:id/emails", async (req: Request, res: Response) => {
    try {
      const emails = await storage.getEngagementEmails(req.params.id);
      res.json(emails);
    } catch (error) {
      console.error("Error fetching engagement emails:", error);
      res.status(500).json({ error: "Failed to fetch engagement emails" });
    }
  });

  // Get single email by ID
  app.get("/api/emails/:id", async (req: Request, res: Response) => {
    try {
      const email = await storage.getEngagementEmail(req.params.id);
      if (!email) {
        return res.status(404).json({ error: "Email not found" });
      }
      res.json(email);
    } catch (error) {
      console.error("Error fetching email:", error);
      res.status(500).json({ error: "Failed to fetch email" });
    }
  });

  // Get unassigned emails (admin)
  app.get("/api/emails/unassigned", async (req: Request, res: Response) => {
    try {
      const emails = await storage.getUnassignedEmails();
      res.json(emails);
    } catch (error) {
      console.error("Error fetching unassigned emails:", error);
      res.status(500).json({ error: "Failed to fetch unassigned emails" });
    }
  });

  // Invoices API
  app.get("/api/invoices", async (req: Request, res: Response) => {
    try {
      const { includeArchived, year, quarter, month } = req.query;
      const filters = {
        includeArchived: includeArchived === "true",
        year: year ? parseInt(year as string, 10) : undefined,
        quarter: quarter ? parseInt(quarter as string, 10) : undefined,
        month: month ? parseInt(month as string, 10) : undefined,
      };
      const invoices = await storage.getInvoices(filters);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({ error: "Failed to fetch invoices" });
    }
  });

  app.get("/api/invoices/summary", async (req: Request, res: Response) => {
    try {
      const { year, quarter, month } = req.query;
      const filters = {
        year: year ? parseInt(year as string, 10) : undefined,
        quarter: quarter ? parseInt(quarter as string, 10) : undefined,
        month: month ? parseInt(month as string, 10) : undefined,
      };
      const summary = await storage.getInvoiceSummary(filters);
      res.json(summary);
    } catch (error) {
      console.error("Error fetching invoice summary:", error);
      res.status(500).json({ error: "Failed to fetch invoice summary" });
    }
  });

  app.get("/api/invoices/:id", async (req: Request, res: Response) => {
    try {
      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      console.error("Error fetching invoice:", error);
      res.status(500).json({ error: "Failed to fetch invoice" });
    }
  });

  app.get("/api/engagements/:engagementId/invoices", async (req: Request, res: Response) => {
    try {
      const invoices = await storage.getInvoicesByEngagement(req.params.engagementId);
      res.json(invoices);
    } catch (error) {
      console.error("Error fetching engagement invoices:", error);
      res.status(500).json({ error: "Failed to fetch engagement invoices" });
    }
  });

  app.post("/api/invoices", async (req: Request, res: Response) => {
    try {
      const body = { ...req.body };
      if (body.invoiceDate && typeof body.invoiceDate === "string") {
        body.invoiceDate = new Date(body.invoiceDate);
      }
      const parsed = insertInvoiceSchema.safeParse(body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid invoice data", details: parsed.error.errors });
      }
      const invoice = await storage.createInvoice(parsed.data);
      res.status(201).json(invoice);
    } catch (error) {
      console.error("Error creating invoice:", error);
      res.status(500).json({ error: "Failed to create invoice" });
    }
  });

  app.put("/api/invoices/:id", async (req: Request, res: Response) => {
    try {
      const body = { ...req.body };
      if (body.invoiceDate && typeof body.invoiceDate === "string") {
        body.invoiceDate = new Date(body.invoiceDate);
      }
      const invoice = await storage.updateInvoice(req.params.id, body);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice:", error);
      res.status(500).json({ error: "Failed to update invoice" });
    }
  });

  app.post("/api/invoices/:id/ready-for-finance", async (req: Request, res: Response) => {
    try {
      const { ready } = req.body;
      const invoice = await storage.setInvoiceReadyForFinance(req.params.id, ready !== false);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice ready status:", error);
      res.status(500).json({ error: "Failed to update invoice" });
    }
  });

  // TODO: SOC2 COMPLIANCE - Replace client-supplied userId with authenticated session
  // This is a development placeholder. Production should use:
  // 1. Session-based authentication (e.g., from req.user via passport/session)
  // 2. CSRF protection middleware
  // 3. Audit logging for finance actions
  app.post("/api/invoices/:id/finance-processed", async (req: Request, res: Response) => {
    try {
      const { processed, userId } = req.body;
      
      // SECURITY NOTE: userId from client is insecure - replace with session-derived identity
      if (userId) {
        const user = await storage.getUser(userId);
        if (!user || (user.role !== 'admin' && user.role !== 'finance')) {
          return res.status(403).json({ error: "Only Finance or Admin users can process invoices" });
        }
      }
      
      const invoice = await storage.setInvoiceFinanceProcessed(req.params.id, processed !== false, userId);
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      console.error("Error updating invoice processed status:", error);
      res.status(500).json({ error: "Failed to update invoice" });
    }
  });

  // Inbound email webhook (for email service providers like SendGrid, Mailgun, etc.)
  const inboundEmailSchema = z.object({
    to: z.string(),
    from: z.string(),
    fromName: z.string().optional(),
    subject: z.string().optional(),
    text: z.string().optional(),
    html: z.string().optional(),
    messageId: z.string().optional(),
    cc: z.string().optional(),
    bcc: z.string().optional(),
    attachments: z.any().optional(),
  });

  app.post("/api/webhooks/inbound-email", async (req: Request, res: Response) => {
    try {
      const parsed = inboundEmailSchema.safeParse(req.body);
      if (!parsed.success) {
        console.error("Invalid inbound email data:", parsed.error);
        return res.status(400).json({ error: "Invalid email data" });
      }

      const { to, from, fromName, subject, text, html, messageId, cc, bcc, attachments } = parsed.data;

      // Check for duplicate emails using messageId
      if (messageId) {
        const exists = await storage.emailExists(messageId);
        if (exists) {
          console.log("Duplicate email detected, skipping:", messageId);
          return res.status(200).json({ status: "duplicate", message: "Email already processed" });
        }
      }

      // Extract email alias from "to" address (e.g., "tr-2025-001@yourapp.com" -> "tr-2025-001")
      const toAddresses = to.split(",").map((addr: string) => addr.trim().toLowerCase());
      let matchedEngagement = null;
      let matchedToEmail = "";

      for (const toAddr of toAddresses) {
        // Extract the local part before @ symbol
        const match = toAddr.match(/^([^@]+)@/);
        if (match) {
          const localPart = match[1];
          const engagement = await storage.getEngagementByEmailAlias(localPart);
          if (engagement) {
            matchedEngagement = engagement;
            matchedToEmail = toAddr;
            break;
          }
        }
      }

      if (matchedEngagement) {
        // Create engagement email
        await storage.createEngagementEmail({
          engagementId: matchedEngagement.id,
          messageId: messageId || null,
          direction: "inbound",
          fromEmail: from,
          fromName: fromName || null,
          toEmails: to,
          ccEmails: cc || null,
          bccEmails: bcc || null,
          subject: subject || null,
          bodyText: text || null,
          bodyHtml: html || null,
          attachments: attachments || null,
          receivedAt: new Date(),
          processedAt: new Date(),
        });

        console.log(`Email filed to engagement ${matchedEngagement.id}:`, subject);
        res.json({ status: "success", engagementId: matchedEngagement.id });
      } else {
        // Create unassigned email
        await storage.createUnassignedEmail({
          messageId: messageId || null,
          toEmail: to,
          fromEmail: from,
          fromName: fromName || null,
          subject: subject || null,
          bodyText: text || null,
          bodyHtml: html || null,
          attachments: attachments || null,
          receivedAt: new Date(),
          processedAt: new Date(),
          reason: "No matching engagement alias found",
        });

        console.log("Unassigned email received:", subject);
        res.json({ status: "unassigned", message: "No matching engagement found" });
      }
    } catch (error) {
      console.error("Error processing inbound email:", error);
      res.status(500).json({ error: "Failed to process email" });
    }
  });

  // Feedback Surveys API
  app.get("/api/feedback/surveys", async (req: Request, res: Response) => {
    try {
      const surveys = await storage.getFeedbackSurveys();
      res.json(surveys);
    } catch (error) {
      console.error("Error fetching feedback surveys:", error);
      res.status(500).json({ error: "Failed to fetch feedback surveys" });
    }
  });

  app.get("/api/feedback/surveys/:id", async (req: Request, res: Response) => {
    try {
      const survey = await storage.getFeedbackSurvey(req.params.id);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }
      res.json(survey);
    } catch (error) {
      console.error("Error fetching feedback survey:", error);
      res.status(500).json({ error: "Failed to fetch feedback survey" });
    }
  });

  app.post("/api/feedback/surveys", async (req: Request, res: Response) => {
    try {
      const parsed = insertFeedbackSurveySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid survey data", details: parsed.error.errors });
      }
      
      // Check if survey already exists for this event
      const existing = await storage.getFeedbackSurveyByEvent(parsed.data.eventId);
      if (existing) {
        return res.status(400).json({ error: "A survey already exists for this event" });
      }
      
      const survey = await storage.createFeedbackSurvey(parsed.data);
      res.status(201).json(survey);
    } catch (error) {
      console.error("Error creating feedback survey:", error);
      res.status(500).json({ error: "Failed to create feedback survey" });
    }
  });

  app.put("/api/feedback/surveys/:id", async (req: Request, res: Response) => {
    try {
      const survey = await storage.updateFeedbackSurvey(req.params.id, req.body);
      if (!survey) {
        return res.status(404).json({ error: "Survey not found" });
      }
      res.json(survey);
    } catch (error) {
      console.error("Error updating feedback survey:", error);
      res.status(500).json({ error: "Failed to update feedback survey" });
    }
  });

  app.delete("/api/feedback/surveys/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteFeedbackSurvey(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Survey not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting feedback survey:", error);
      res.status(500).json({ error: "Failed to delete feedback survey" });
    }
  });

  // Survey Responses API
  app.get("/api/feedback/surveys/:surveyId/responses", async (req: Request, res: Response) => {
    try {
      const responses = await storage.getSurveyResponses(req.params.surveyId);
      res.json(responses);
    } catch (error) {
      console.error("Error fetching survey responses:", error);
      res.status(500).json({ error: "Failed to fetch survey responses" });
    }
  });

  app.post("/api/feedback/surveys/:surveyId/responses", async (req: Request, res: Response) => {
    try {
      const parsed = insertSurveyResponseSchema.safeParse({
        ...req.body,
        surveyId: req.params.surveyId
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid response data", details: parsed.error.errors });
      }
      const response = await storage.createSurveyResponse(parsed.data);
      res.status(201).json(response);
    } catch (error) {
      console.error("Error creating survey response:", error);
      res.status(500).json({ error: "Failed to create survey response" });
    }
  });

  app.delete("/api/feedback/responses/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteSurveyResponse(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Response not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting survey response:", error);
      res.status(500).json({ error: "Failed to delete survey response" });
    }
  });

  // Improvement Items API
  app.get("/api/feedback/improvement-items", async (req: Request, res: Response) => {
    try {
      const { surveyId, engagementId, status } = req.query;
      const filters = {
        surveyId: surveyId as string | undefined,
        engagementId: engagementId as string | undefined,
        status: status as string | undefined
      };
      const items = await storage.getImprovementItems(filters);
      res.json(items);
    } catch (error) {
      console.error("Error fetching improvement items:", error);
      res.status(500).json({ error: "Failed to fetch improvement items" });
    }
  });

  app.post("/api/feedback/improvement-items", async (req: Request, res: Response) => {
    try {
      const parsed = insertImprovementItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid improvement item data", details: parsed.error.errors });
      }
      const item = await storage.createImprovementItem(parsed.data);
      res.status(201).json(item);
    } catch (error) {
      console.error("Error creating improvement item:", error);
      res.status(500).json({ error: "Failed to create improvement item" });
    }
  });

  app.put("/api/feedback/improvement-items/:id", async (req: Request, res: Response) => {
    try {
      const item = await storage.updateImprovementItem(req.params.id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Improvement item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error updating improvement item:", error);
      res.status(500).json({ error: "Failed to update improvement item" });
    }
  });

  app.delete("/api/feedback/improvement-items/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteImprovementItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Improvement item not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting improvement item:", error);
      res.status(500).json({ error: "Failed to delete improvement item" });
    }
  });

  // Feedback Statistics API
  app.get("/api/feedback/stats", async (req: Request, res: Response) => {
    try {
      const stats = await storage.getFeedbackStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching feedback stats:", error);
      res.status(500).json({ error: "Failed to fetch feedback stats" });
    }
  });

  // Get events that don't have surveys yet (for linking)
  app.get("/api/scheduled-events/without-surveys", async (req: Request, res: Response) => {
    try {
      const events = await storage.getScheduledEvents();
      const surveys = await storage.getFeedbackSurveys();
      const eventIdsWithSurveys = new Set(surveys.map(s => s.eventId));
      
      // Filter to events without surveys and enrich with engagement/client data
      const eventsWithoutSurveys = await Promise.all(
        events
          .filter(e => !eventIdsWithSurveys.has(e.id))
          .map(async (event) => {
            const engagement = await storage.getEngagement(event.engagementId);
            return {
              ...event,
              engagement: engagement || undefined
            };
          })
      );
      
      res.json(eventsWithoutSurveys);
    } catch (error) {
      console.error("Error fetching events without surveys:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  return httpServer;
}

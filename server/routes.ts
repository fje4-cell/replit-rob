import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEngagementSchema, insertClientSchema } from "@shared/schema";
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
      const parsed = insertEngagementSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid engagement data", details: parsed.error.errors });
      }
      const engagement = await storage.createEngagement(parsed.data);
      res.status(201).json(engagement);
    } catch (error) {
      console.error("Error creating engagement:", error);
      res.status(500).json({ error: "Failed to create engagement" });
    }
  });

  app.put("/api/engagements/:id", async (req: Request, res: Response) => {
    try {
      const engagement = await storage.updateEngagement(req.params.id, req.body);
      if (!engagement) {
        return res.status(404).json({ error: "Engagement not found" });
      }
      res.json(engagement);
    } catch (error) {
      console.error("Error updating engagement:", error);
      res.status(500).json({ error: "Failed to update engagement" });
    }
  });

  app.delete("/api/engagements/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteEngagement(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Engagement not found" });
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

  return httpServer;
}

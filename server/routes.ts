import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage, getWeekId } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  app.post(api.groups.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.groups.create.input.parse(req.body);
      const group = await storage.createGroup(input.name, userId);
      const members = await storage.getGroupMembers(group.id);
      const currentWeekId = getWeekId(new Date());
      const currentUserWeeklyCount = await storage.getUserWeeklyCount(userId, currentWeekId);
      
      res.status(201).json({
        group,
        members: members.map(m => ({
          userId: m.user.id,
          firstName: m.user.firstName,
          lastName: m.user.lastName,
          profileImageUrl: m.user.profileImageUrl,
          weeklyCount: m.weeklyCount
        })),
        currentUserWeeklyCount,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.groups.join.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.groups.join.input.parse(req.body);
      const group = await storage.joinGroup(input.joinCode, userId);
      
      if (!group) {
        return res.status(404).json({ message: "Group not found or invalid join code" });
      }

      const members = await storage.getGroupMembers(group.id);
      const currentWeekId = getWeekId(new Date());
      const currentUserWeeklyCount = await storage.getUserWeeklyCount(userId, currentWeekId);
      
      res.json({
        group,
        members: members.map(m => ({
          userId: m.user.id,
          firstName: m.user.firstName,
          lastName: m.user.lastName,
          profileImageUrl: m.user.profileImageUrl,
          weeklyCount: m.weeklyCount
        })),
        currentUserWeeklyCount,
      });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      if (err.message.includes("full")) {
        return res.status(403).json({ message: err.message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.groups.leave.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      await storage.leaveGroup(userId);
      res.json({ message: "Left group successfully" });
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.groups.current.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const group = await storage.getCurrentGroup(userId);
      if (!group) {
        return res.json(null);
      }

      const members = await storage.getGroupMembers(group.id);
      const currentWeekId = getWeekId(new Date());
      const currentUserWeeklyCount = await storage.getUserWeeklyCount(userId, currentWeekId);
      
      res.json({
        group,
        members: members.map(m => ({
          userId: m.user.id,
          firstName: m.user.firstName,
          lastName: m.user.lastName,
          profileImageUrl: m.user.profileImageUrl,
          weeklyCount: m.weeklyCount
        })),
        currentUserWeeklyCount,
      });
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.post(api.events.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const group = await storage.getCurrentGroup(userId);
      if (!group) {
        return res.status(403).json({ message: "Must be in a group to log events" });
      }

      const currentWeekId = getWeekId(new Date());
      await storage.createEvent(userId, group.id, currentWeekId);
      res.status(201).json({ message: "Event logged" });
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.events.history.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getWeeklyHistory(userId);
      res.json(history);
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.put("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { firstName, lastName } = req.body;
      await storage.updateProfile(userId, firstName || "", lastName || "");
      res.json({ message: "Profile updated" });
    } catch (err) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  return httpServer;
}

import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertFeatureFlagSchema, insertUserSegmentSchema, type RealtimeUpdate } from "@shared/schema";
import { z } from "zod";

interface WebSocketClient extends WebSocket {
  isAlive?: boolean;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const clients = new Set<WebSocketClient>();

  // Broadcast to all connected clients
  function broadcast(data: RealtimeUpdate) {
    const message = JSON.stringify(data);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  wss.on('connection', (ws: WebSocketClient) => {
    console.log('WebSocket client connected');
    ws.isAlive = true;
    clients.add(ws);

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
      clients.delete(ws);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
      clients.delete(ws);
    });
  });

  // Heartbeat to keep connections alive
  setInterval(() => {
    clients.forEach(ws => {
      if (!ws.isAlive) {
        clients.delete(ws);
        return ws.terminate();
      }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  // API Routes

  // Dashboard stats
  app.get('/api/dashboard/stats', async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch dashboard stats' });
    }
  });

  // Feature Flags
  app.get('/api/flags', async (req, res) => {
    try {
      const { environment } = req.query;
      let flags = await storage.getFeatureFlags();
      
      if (environment && environment !== 'all') {
        flags = flags.filter(flag => flag.environment === environment);
      }
      
      res.json(flags);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch feature flags' });
    }
  });

  app.get('/api/flags/:id', async (req, res) => {
    try {
      const flag = await storage.getFeatureFlag(req.params.id);
      if (!flag) {
        return res.status(404).json({ message: 'Feature flag not found' });
      }
      res.json(flag);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch feature flag' });
    }
  });

  app.post('/api/flags', async (req, res) => {
    try {
      const flagData = insertFeatureFlagSchema.parse(req.body);
      const flag = await storage.createFeatureFlag(flagData);
      
      // Broadcast real-time update
      broadcast({
        type: 'flag_created',
        flagId: flag.id,
        details: `Flag ${flag.name} created`,
        timestamp: new Date().toISOString(),
      });
      
      res.status(201).json(flag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid flag data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create feature flag' });
    }
  });

  app.put('/api/flags/:id', async (req, res) => {
    try {
      const updates = insertFeatureFlagSchema.partial().parse(req.body);
      const flag = await storage.updateFeatureFlag(req.params.id, updates);
      
      // Broadcast real-time update
      broadcast({
        type: 'flag_updated',
        flagId: flag.id,
        details: `Flag ${flag.name} updated`,
        timestamp: new Date().toISOString(),
      });
      
      res.json(flag);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid update data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to update feature flag' });
    }
  });

  app.delete('/api/flags/:id', async (req, res) => {
    try {
      const success = await storage.deleteFeatureFlag(req.params.id);
      if (!success) {
        return res.status(404).json({ message: 'Feature flag not found' });
      }
      
      // Broadcast real-time update
      broadcast({
        type: 'flag_deleted',
        flagId: req.params.id,
        details: 'Flag deleted',
        timestamp: new Date().toISOString(),
      });
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: 'Failed to delete feature flag' });
    }
  });

  // Toggle flag endpoint
  app.post('/api/flags/:id/toggle', async (req, res) => {
    try {
      const flag = await storage.getFeatureFlag(req.params.id);
      if (!flag) {
        return res.status(404).json({ message: 'Feature flag not found' });
      }
      
      const updatedFlag = await storage.updateFeatureFlag(req.params.id, { enabled: !flag.enabled });
      
      // Broadcast real-time update
      broadcast({
        type: 'flag_updated',
        flagId: updatedFlag.id,
        details: `Flag ${updatedFlag.name} ${updatedFlag.enabled ? 'enabled' : 'disabled'}`,
        timestamp: new Date().toISOString(),
      });
      
      res.json(updatedFlag);
    } catch (error) {
      res.status(500).json({ message: 'Failed to toggle feature flag' });
    }
  });

  // User Segments
  app.get('/api/flags/:flagId/segments', async (req, res) => {
    try {
      const segments = await storage.getUserSegments(req.params.flagId);
      res.json(segments);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch user segments' });
    }
  });

  app.post('/api/flags/:flagId/segments', async (req, res) => {
    try {
      const segmentData = insertUserSegmentSchema.parse({
        ...req.body,
        flagId: req.params.flagId,
      });
      const segment = await storage.createUserSegment(segmentData);
      
      // Broadcast real-time update
      broadcast({
        type: 'segment_updated',
        flagId: req.params.flagId,
        details: `Segment ${segment.name} created`,
        timestamp: new Date().toISOString(),
      });
      
      res.status(201).json(segment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid segment data', errors: error.errors });
      }
      res.status(500).json({ message: 'Failed to create user segment' });
    }
  });

  // Activities
  app.get('/api/activities', async (req, res) => {
    try {
      const { flagId, limit } = req.query;
      const activities = await storage.getFlagActivities(
        flagId as string | undefined,
        limit ? parseInt(limit as string) : undefined
      );
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch activities' });
    }
  });

  // Analytics
  app.get('/api/flags/:flagId/analytics', async (req, res) => {
    try {
      const analytics = await storage.getAnalytics(req.params.flagId);
      res.json(analytics);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch analytics' });
    }
  });

  // Developer API - Check flag status
  app.get('/api/check/:key', async (req, res) => {
    try {
      const { key } = req.params;
      const { userId, region, userType } = req.query;
      
      const flag = await storage.getFeatureFlagByKey(key);
      if (!flag) {
        return res.status(404).json({ message: 'Feature flag not found' });
      }

      // Simple check - in production this would include more sophisticated segmentation logic
      const isEnabled = flag.enabled;
      
      res.json({
        key: flag.key,
        enabled: isEnabled,
        environment: flag.environment,
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to check feature flag' });
    }
  });

  return httpServer;
}

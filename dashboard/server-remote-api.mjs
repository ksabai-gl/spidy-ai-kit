/**
 * Spidy AI Kit Dashboard - Remote API Module
 *
 * Express server that provides REST/WebSocket API for cloud-hosted UI.
 * Uses server-core.mjs for business logic.
 */

import express from 'express';
import { WebSocketServer } from 'ws';
import http from 'node:http';
import {
  resolveSettings,
  allRepos,
  listReviews,
  history,
  ruleIdeas,
  usageSummary,
  MODEL_CHOICES,
  RECOMMENDED_MODELS,
  MODEL_TASKS
} from './server-core.mjs';

export function createRemoteAPI(options = {}) {
  const {
    port = 3001,
    apiEndpoint = '/api',
    wsEndpoint = '/agent-connect',
    enableCors = true,
    env = process.env
  } = options;

  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: wsEndpoint });

  // Middleware
  app.use(express.json());

  if (enableCors) {
    app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type');
      next();
    });
  }

  // ========================================================================
  // REST Endpoints
  // ========================================================================

  const api = express.Router();

  // Health check
  api.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Settings
  api.get('/settings', (req, res) => {
    try {
      const settings = resolveSettings({}, env);
      res.json({
        ok: true,
        settings: {
          root: settings.root,
          reportsDir: settings.reportsDir,
          allowEdits: settings.allowEdits,
          welcome: settings.welcome,
          autoRefresh: settings.autoRefresh,
          refreshMinutes: settings.refreshMinutes,
          modelChoices: MODEL_CHOICES,
          recommendedModels: RECOMMENDED_MODELS,
          modelTasks: MODEL_TASKS
        }
      });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // Repositories
  api.get('/repos', (req, res) => {
    try {
      const settings = resolveSettings({}, env);
      const repos = allRepos(settings);
      res.json({ ok: true, repos });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // Reviews
  api.get('/reviews', (req, res) => {
    try {
      const settings = resolveSettings({}, env);
      const reviews = listReviews(settings.reportsDir);
      res.json({ ok: true, reviews });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // History
  api.get('/history', (req, res) => {
    try {
      const settings = resolveSettings({}, env);
      const hist = history(settings.reportsDir);
      res.json({ ok: true, history: hist });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // Rule Ideas
  api.get('/rule-ideas', (req, res) => {
    try {
      const settings = resolveSettings({}, env);
      const ideas = ruleIdeas(settings.reportsDir);
      res.json({ ok: true, ideas });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // Usage Summary
  api.get('/usage', (req, res) => {
    try {
      const days = parseInt(req.query.days) || 30;
      const summary = usageSummary(days, env);
      res.json({ ok: true, usage: summary });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // 404 Handler
  api.use((req, res) => {
    res.status(404).json({ ok: false, error: 'Not found' });
  });

  // ========================================================================
  // WebSocket (for agent connection)
  // ========================================================================

  const agents = new Map();

  wss.on('connection', (ws, req) => {
    const agentId = `agent-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    agents.set(agentId, ws);

    console.log(`[${new Date().toISOString()}] Agent connected: ${agentId}`);

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data);
        // Message handling would be implemented based on agent actions
        // For now, echo back for testing
        ws.send(JSON.stringify({ ...msg, echo: true }));
      } catch (err) {
        console.error('Message error:', err.message);
      }
    });

    ws.on('close', () => {
      agents.delete(agentId);
      console.log(`[${new Date().toISOString()}] Agent disconnected: ${agentId}`);
    });

    ws.on('error', (err) => {
      console.error(`[${new Date().toISOString()}] Agent error: ${err.message}`);
    });
  });

  // ========================================================================
  // Server Control
  // ========================================================================

  const serverInstance = {
    start: () => {
      return new Promise((resolve) => {
        server.listen(port, '127.0.0.1', () => {
          console.log(`[${new Date().toISOString()}] 🚀 Remote API server listening on port ${port}`);
          console.log(`[${new Date().toISOString()}] REST API: http://127.0.0.1:${port}${apiEndpoint}`);
          console.log(`[${new Date().toISOString()}] WebSocket: ws://127.0.0.1:${port}${wsEndpoint}`);
          resolve();
        });
      });
    },

    stop: () => {
      return new Promise((resolve) => {
        server.close(() => {
          console.log(`[${new Date().toISOString()}] ✅ Server stopped`);
          resolve();
        });
      });
    },

    getStats: () => ({
      connectedAgents: agents.size,
      uptime: process.uptime(),
      memory: process.memoryUsage()
    })
  };

  // Mount API
  app.use(apiEndpoint, api);

  // Serve static files if public dir exists (optional)
  app.use(express.static('./dashboard/public'));

  return serverInstance;
}

// Standalone mode
if (import.meta.url === `file://${process.argv[1]}`) {
  const api = createRemoteAPI({ port: 3001 });

  api.start().then(() => {
    process.on('SIGINT', () => {
      console.log('\nShutting down...');
      api.stop().then(() => process.exit(0));
    });
  });
}

export default createRemoteAPI;

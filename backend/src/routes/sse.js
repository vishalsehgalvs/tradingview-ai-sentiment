import { Router } from 'express';
import { addClient, removeClient, clientCount, broadcast } from '../services/sseManager.js';
import { logger } from '../utils/logger.js';

export const sseRouter = Router();

/**
 * GET /sse/stream
 *
 * Opens a Server-Sent Events connection. The client receives:
 *   - "connected"   — sent once on connection
 *   - "heartbeat"   — sent every 20 seconds to keep the connection alive
 *   - "processing"  — broadcast when a webhook is received and processing begins
 *   - "signal"      — broadcast with the full AI signal after Claude responds
 *   - "error"       — broadcast if AI analysis fails
 */
sseRouter.get('/stream', (req, res) => {
  // SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-store, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // disable nginx buffering
  res.flushHeaders();

  // Register this client
  addClient(res);
  logger.info(`SSE client connected. Total clients: ${clientCount()}`);

  // Send an immediate "connected" event
  res.write(
    `event: connected\ndata: ${JSON.stringify({ message: 'Connected to AI signal stream', timestamp: new Date().toISOString() })}\n\n`
  );

  // Heartbeat every 20 seconds to prevent proxy / load-balancer timeouts
  const heartbeatInterval = setInterval(() => {
    try {
      res.write(`event: heartbeat\ndata: ${JSON.stringify({ ts: Date.now() })}\n\n`);
    } catch {
      clearInterval(heartbeatInterval);
    }
  }, 20_000);

  // Clean up when the client disconnects
  req.on('close', () => {
    clearInterval(heartbeatInterval);
    removeClient(res);
    logger.info(`SSE client disconnected. Total clients: ${clientCount()}`);
  });
});

/**
 * GET /sse/clients
 * Simple diagnostic endpoint — returns the number of active SSE connections.
 */
sseRouter.get('/clients', (_req, res) => {
  res.json({ connectedClients: clientCount() });
});

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validateWebhookPayload } from '../utils/validateWebhook.js';
import { fetchMarketContext } from '../services/marketData.js';
import { analyseWithClaude } from '../services/claudeAnalysis.js';
import { broadcast } from '../services/sseManager.js';
import { logger } from '../utils/logger.js';

export const webhookRouter = Router();

// Strict rate limit for the webhook endpoint — TradingView alerts are low-frequency
const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  message: { error: 'Webhook rate limit exceeded' },
});

/**
 * POST /webhook/tradingview
 *
 * Receives a TradingView alert JSON payload, validates it, fetches market
 * context, runs Claude analysis, and broadcasts the result via SSE.
 */
webhookRouter.post('/tradingview', webhookLimiter, async (req, res) => {
  // 1. Validate payload shape and secret
  const errors = validateWebhookPayload(req.body);
  if (errors.length > 0) {
    logger.warn(`Webhook validation failed: ${errors.join('; ')}`);
    // Always return 400, never 401/403, to avoid leaking whether the secret was correct
    return res.status(400).json({ error: 'Invalid payload', details: errors });
  }

  // Acknowledge immediately — TradingView expects a fast response
  res.status(202).json({ status: 'accepted' });

  const payload = req.body;
  logger.info(`Webhook received for ${payload.ticker} on ${payload.interval}`);

  // Broadcast a "processing" event so the UI shows a loading state
  broadcast('processing', {
    ticker: payload.ticker,
    interval: payload.interval,
    close: payload.close,
    time: payload.time,
  });

  // 2. Fetch news + macro data in parallel
  let news = [];
  let macro = {};
  try {
    const context = await fetchMarketContext(payload.ticker);
    news = context.news;
    macro = context.macro;
    logger.info(`Fetched ${news.length} news articles and ${Object.keys(macro).length} macro symbols`);
  } catch (err) {
    logger.error(`Market context fetch failed: ${err.message}`);
    // Continue with empty data — Claude can still reason from OHLCV
  }

  // 3. Run Claude analysis
  let signal;
  try {
    signal = await analyseWithClaude({ payload, news, macro });
  } catch (err) {
    logger.error(`Claude analysis failed: ${err.message}`);
    broadcast('error', { message: 'AI analysis failed', ticker: payload.ticker });
    return;
  }

  // 4. Broadcast the final signal to all SSE clients
  const event = {
    ticker: payload.ticker,
    exchange: payload.exchange,
    interval: payload.interval,
    close: payload.close,
    time: payload.time ?? new Date().toISOString(),
    pine_score: payload.pine_score ?? null,
    pine_signal: payload.pine_signal ?? null,
    signal,
    newsCount: news.length,
    macroSnapshot: macro,
    processedAt: new Date().toISOString(),
  };

  broadcast('signal', event);
  logger.info(`Signal broadcast complete for ${payload.ticker}: ${signal.direction}`);
});

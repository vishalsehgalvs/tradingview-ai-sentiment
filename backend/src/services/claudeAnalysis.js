import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger.js';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * Build the system prompt that primes Claude as a trading analyst.
 */
function buildSystemPrompt() {
  return `You are a quantitative trading analyst AI. Your job is to analyse incoming TradingView alert data alongside real-time news sentiment and global macro data, then produce a structured JSON trading signal.

Output ONLY a valid JSON object — no extra prose, no markdown code fences. The JSON must conform exactly to this schema:

{
  "score": <integer -100 to 100>,
  "direction": <"STRONG_BUY" | "BUY" | "NEUTRAL" | "SELL" | "STRONG_SELL">,
  "confidence": <integer 0 to 100>,
  "priceTargets": {
    "targetHigh": <number or null>,
    "targetLow": <number or null>,
    "stopLoss": <number or null>
  },
  "newsSentiment": <"VERY_POSITIVE" | "POSITIVE" | "NEUTRAL" | "NEGATIVE" | "VERY_NEGATIVE">,
  "macroOutlook": <"RISK_ON" | "NEUTRAL" | "RISK_OFF">,
  "keyFactors": [<string>, ...],
  "reasoning": <string, max 300 words>
}

Rules:
- score: composite [-100, 100] where 100 = maximum bullish, -100 = maximum bearish
- confidence: how certain you are given available data [0–100]
- priceTargets: base them on recent OHLCV and price structure; set null if insufficient data
- keyFactors: up to 5 bullet-point strings naming the decisive factors
- reasoning: clear, concise rationale a trader can act on
- Never include any text outside the JSON`;
}

/**
 * Build the user prompt from the full context bundle.
 */
function buildUserPrompt({ payload, news, macro }) {
  const newsSection =
    news.length === 0
      ? 'No news articles available.'
      : news
          .slice(0, 15)
          .map(
            (a, i) =>
              `[${i + 1}] Source: ${a.source} | ${a.publishedAt ?? 'N/A'}\n    Headline: ${a.headline}\n    Summary: ${a.summary ?? 'N/A'}`
          )
          .join('\n\n');

  const macroSection = Object.entries(macro)
    .map(([key, val]) => {
      if (!val) return `${key}: unavailable`;
      return `${key}: price=${val.price}, change=${val.change} (${val.changePct}%)`;
    })
    .join('\n');

  return `## TradingView Alert Payload
Ticker: ${payload.ticker} | Exchange: ${payload.exchange} | Interval: ${payload.interval}
Time: ${payload.time ?? 'N/A'}
OHLCV: O=${payload.open} H=${payload.high} L=${payload.low} C=${payload.close} V=${payload.volume}
Pine Script AI Score (local technicals): ${payload.pine_score ?? 'N/A'}
Technical Signal: ${payload.pine_signal ?? 'N/A'}
RSI: ${payload.rsi ?? 'N/A'}
MACD: ${payload.macd ?? 'N/A'}
SMA20: ${payload.sma20 ?? 'N/A'} | EMA50: ${payload.ema50 ?? 'N/A'} | EMA200: ${payload.ema200 ?? 'N/A'}

## Recent News (last 7 days)
${newsSection}

## Global Macro Data
${macroSection}

Based on the above data, produce your trading signal JSON now.`;
}

/**
 * Call the Claude API and return the parsed signal object.
 * Throws if the API call fails or the response is not valid JSON.
 */
export async function analyseWithClaude({ payload, news, macro }) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY environment variable is not configured');
  }

  const systemPrompt = buildSystemPrompt();
  const userPrompt = buildUserPrompt({ payload, news, macro });

  logger.debug(`Sending prompt to Claude for ${payload.ticker}`);

  let rawText = '';
  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [{ role: 'user', content: userPrompt }],
      system: systemPrompt,
    });

    rawText = message.content?.[0]?.text ?? '';
  } catch (err) {
    logger.error(`Claude API call failed: ${err.message}`);
    throw new Error(`Claude API error: ${err.message}`);
  }

  // Parse the JSON response — Claude is instructed to return only JSON
  let signal;
  try {
    signal = JSON.parse(rawText.trim());
  } catch {
    logger.error(`Claude returned non-JSON response: ${rawText.slice(0, 200)}`);
    throw new Error('Claude returned a response that could not be parsed as JSON');
  }

  // Basic shape validation
  const requiredFields = ['score', 'direction', 'confidence', 'priceTargets', 'newsSentiment', 'macroOutlook', 'keyFactors', 'reasoning'];
  for (const field of requiredFields) {
    if (!(field in signal)) {
      throw new Error(`Claude response missing required field: ${field}`);
    }
  }

  // Clamp numeric values to safe ranges
  signal.score = Math.max(-100, Math.min(100, Number(signal.score)));
  signal.confidence = Math.max(0, Math.min(100, Number(signal.confidence)));

  logger.info(`Claude analysis complete for ${payload.ticker}: direction=${signal.direction}, score=${signal.score}`);
  return signal;
}

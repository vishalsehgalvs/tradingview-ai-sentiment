# TradingView AI Sentiment Indicator

A production-ready system that receives TradingView webhook alerts, runs AI analysis via Anthropic Claude, and displays live signals in a companion web panel.

## Architecture

```
TradingView Pine Script
  └─ alertcondition fires
       └─ POST /webhook/tradingview (JSON + secret)
            └─ Express server validates payload
                 ├─ Fetch news (Finnhub + NewsAPI) in parallel
                 ├─ Fetch macro data (Gold, Crude, DXY, VIX, 10Y) in parallel
                 └─ Call Anthropic Claude claude-sonnet-4-20250514
                      └─ SSE broadcast → React panel updates live
```

## Project Structure

```
.
├── backend/                  Node.js/Express server
│   ├── src/
│   │   ├── server.js         Entry point
│   │   ├── routes/
│   │   │   ├── webhook.js    POST /webhook/tradingview
│   │   │   └── sse.js        GET /sse/stream
│   │   ├── services/
│   │   │   ├── marketData.js Finnhub + NewsAPI fetcher
│   │   │   ├── claudeAnalysis.js Anthropic client
│   │   │   └── sseManager.js SSE client registry
│   │   └── utils/
│   │       ├── logger.js     Winston logger
│   │       └── validateWebhook.js Payload + secret validation
│   ├── .env.example
│   └── package.json
│
├── frontend/                 React + Vite companion panel
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── types/index.ts    Shared TypeScript types
│   │   ├── hooks/useSSE.ts   SSE hook with auto-reconnect
│   │   └── components/
│   │       ├── Dashboard.tsx
│   │       ├── ScoreMeter.tsx
│   │       ├── MacroPanel.tsx
│   │       ├── SentimentCard.tsx
│   │       ├── PriceTargets.tsx
│   │       ├── ReasoningCard.tsx
│   │       ├── SignalHistory.tsx
│   │       └── StatusBar.tsx
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── package.json
│
└── pine_script/
    └── ai_sentiment_indicator.pine   Pine Script v5 indicator
```

## Quick Start

### 1. Configure environment variables

```bash
cd backend
cp .env.example .env
# Edit .env and fill in your API keys
```

Required keys:
| Variable | Where to get it |
|---|---|
| `WEBHOOK_SECRET` | Generate any strong random string (e.g. `openssl rand -hex 32`) |
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) |
| `FINNHUB_API_KEY` | [finnhub.io](https://finnhub.io) — free tier available |
| `NEWS_API_KEY` | [newsapi.org](https://newsapi.org) — free tier available |

### 2. Install and start the backend

```bash
cd backend
npm install
npm run dev        # development (nodemon)
# or
npm start          # production
```

The server starts on `http://localhost:3001`.

### 3. Install and start the frontend

```bash
cd frontend
npm install
npm run dev
```

The panel opens at `http://localhost:5173`. During development, Vite proxies `/sse` and `/webhook` to the backend automatically.

### 4. Add the Pine Script indicator

1. Open TradingView → Pine Script Editor.
2. Paste the contents of `pine_script/ai_sentiment_indicator.pine`.
3. Click **Add to chart**.
4. In indicator settings, set **Webhook Secret** to your `WEBHOOK_SECRET` value.

### 5. Create a TradingView Alert

1. Click the **Alert** button (⏰) on any chart with the indicator active.
2. **Condition**: select `AI Sentiment Indicator` → your preferred alertcondition.
3. **Frequency**: Once Per Bar Close (recommended).
4. **Webhook URL**: `http://YOUR_PUBLIC_SERVER_IP:3001/webhook/tradingview`
5. **Message**: leave blank — the Pine Script fills it automatically.
6. Save the alert.

> For local testing, use [ngrok](https://ngrok.com) to expose your localhost:  
> `ngrok http 3001`  
> Then paste the ngrok HTTPS URL as the webhook URL in TradingView.

## Signal Payload

The webhook receives this JSON from TradingView:

```json
{
  "secret": "YOUR_WEBHOOK_SECRET",
  "ticker": "AAPL",
  "exchange": "NASDAQ",
  "interval": "1D",
  "time": "2025-05-14T16:00:00Z",
  "open": 182.5,
  "high": 185.0,
  "low": 181.2,
  "close": 184.5,
  "volume": 52000000,
  "pine_score": 72,
  "pine_signal": "STRONG_BUY",
  "rsi": 61.5,
  "macd": 0.00312,
  "sma20": 181.45,
  "ema50": 178.9,
  "ema200": 172.3
}
```

## AI Signal Response

Claude returns a structured JSON signal:

```json
{
  "score": 78,
  "direction": "STRONG_BUY",
  "confidence": 82,
  "priceTargets": {
    "targetHigh": 192.5,
    "targetLow": 179.0,
    "stopLoss": 176.8
  },
  "newsSentiment": "POSITIVE",
  "macroOutlook": "RISK_ON",
  "keyFactors": [
    "Price above all major MAs with full bullish alignment",
    "Strong volume surge (+1.8× average) on breakout",
    "Positive earnings sentiment in recent news",
    "Risk-on macro: Gold flat, DXY weakening",
    "RSI at 61 — room to run before overbought"
  ],
  "reasoning": "..."
}
```

## Security

- Webhook payloads require a shared secret (timing-safe comparison).
- CORS is locked to the configured `FRONTEND_ORIGIN`.
- Helmet.js adds security headers to all responses.
- Rate limiting: 30 webhook requests/minute, 200 global requests/minute.
- JSON body size capped at 100 kb.
- Ticker values are sanitised before use in external API calls.

## Production Deployment

For production, set `NODE_ENV=production` and ensure:

- Backend is behind HTTPS (TradingView webhooks require HTTPS).
- `FRONTEND_ORIGIN` is set to your actual frontend domain.
- The `logs/` directory is writable by the process user.
- Consider using PM2 (`pm2 start src/server.js`) for process management.

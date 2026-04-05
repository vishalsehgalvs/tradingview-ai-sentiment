import axios from 'axios';
import { logger } from '../utils/logger.js';

const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const NEWSAPI_BASE = 'https://newsapi.org/v2';

// Macro symbols available through Finnhub quote endpoint
// OANDA:XAU_USD = Gold, OANDA:BCO_USD = Brent Crude, OANDA:US10Y = 10Y Yield
// TVC:DXY = US Dollar Index, TVC:VIX = VIX
const MACRO_SYMBOLS = {
  gold: 'OANDA:XAU_USD',
  crude: 'OANDA:BCO_USD',
  dxy: 'TVC:DXY',
  vix: 'TVC:VIX',
  yield10y: 'TVC:US10Y',
};

/**
 * Fetch the latest company/symbol news from Finnhub.
 * Returns up to `limit` articles.
 */
async function fetchFinnhubNews(ticker, limit = 10) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    logger.warn('FINNHUB_API_KEY not set — skipping Finnhub news fetch');
    return [];
  }

  const to = new Date();
  const from = new Date(to.getTime() - 7 * 24 * 60 * 60 * 1000); // last 7 days
  const fromStr = from.toISOString().split('T')[0];
  const toStr = to.toISOString().split('T')[0];

  // Sanitise ticker — only alphanumeric and dots allowed
  const safeTicker = ticker.replace(/[^A-Za-z0-9.]/g, '').toUpperCase();

  try {
    const { data } = await axios.get(`${FINNHUB_BASE}/company-news`, {
      params: { symbol: safeTicker, from: fromStr, to: toStr, token: apiKey },
      timeout: 8000,
    });

    if (!Array.isArray(data)) return [];

    return data.slice(0, limit).map((article) => ({
      source: 'Finnhub',
      headline: article.headline ?? '',
      summary: article.summary ?? '',
      url: article.url ?? '',
      sentiment: article.sentiment ?? null,
      publishedAt: article.datetime
        ? new Date(article.datetime * 1000).toISOString()
        : null,
    }));
  } catch (err) {
    logger.error(`Finnhub news fetch failed for ${safeTicker}: ${err.message}`);
    return [];
  }
}

/**
 * Fetch recent news headlines from NewsAPI.
 * Returns up to `limit` articles.
 */
async function fetchNewsApiArticles(ticker, limit = 10) {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) {
    logger.warn('NEWS_API_KEY not set — skipping NewsAPI fetch');
    return [];
  }

  // Sanitise ticker before embedding in query string
  const safeTicker = ticker.replace(/[^A-Za-z0-9. ]/g, '').trim().toUpperCase();

  try {
    const { data } = await axios.get(`${NEWSAPI_BASE}/everything`, {
      params: {
        q: safeTicker,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: limit,
        apiKey,
      },
      timeout: 8000,
    });

    if (!Array.isArray(data?.articles)) return [];

    return data.articles.map((article) => ({
      source: article.source?.name ?? 'NewsAPI',
      headline: article.title ?? '',
      summary: article.description ?? '',
      url: article.url ?? '',
      sentiment: null,
      publishedAt: article.publishedAt ?? null,
    }));
  } catch (err) {
    logger.error(`NewsAPI fetch failed for ${safeTicker}: ${err.message}`);
    return [];
  }
}

/**
 * Fetch a single Finnhub quote for a symbol.
 * Returns { c (current), h (high), l (low), o (open), pc (prev close) } or null.
 */
async function fetchFinnhubQuote(symbol) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) return null;

  try {
    const { data } = await axios.get(`${FINNHUB_BASE}/quote`, {
      params: { symbol, token: apiKey },
      timeout: 6000,
    });
    return data;
  } catch (err) {
    logger.error(`Finnhub quote fetch failed for ${symbol}: ${err.message}`);
    return null;
  }
}

/**
 * Fetch all macro data in parallel.
 * Returns an object keyed by asset name.
 */
async function fetchMacroData() {
  const entries = Object.entries(MACRO_SYMBOLS);
  const results = await Promise.allSettled(
    entries.map(([, symbol]) => fetchFinnhubQuote(symbol))
  );

  const macro = {};
  entries.forEach(([name], index) => {
    const result = results[index];
    if (result.status === 'fulfilled' && result.value) {
      macro[name] = {
        price: result.value.c,
        change: result.value.c - result.value.pc,
        changePct:
          result.value.pc !== 0
            ? (((result.value.c - result.value.pc) / result.value.pc) * 100).toFixed(2)
            : '0.00',
        high: result.value.h,
        low: result.value.l,
      };
    } else {
      macro[name] = null;
    }
  });

  return macro;
}

/**
 * Main data fetcher — fetches news and macro data in parallel.
 */
export async function fetchMarketContext(ticker) {
  const [finnhubNews, newsApiArticles, macroData] = await Promise.allSettled([
    fetchFinnhubNews(ticker),
    fetchNewsApiArticles(ticker),
    fetchMacroData(),
  ]);

  return {
    news: [
      ...(finnhubNews.status === 'fulfilled' ? finnhubNews.value : []),
      ...(newsApiArticles.status === 'fulfilled' ? newsApiArticles.value : []),
    ],
    macro: macroData.status === 'fulfilled' ? macroData.value : {},
  };
}

// All shared TypeScript types for the AI sentiment panel

export type Direction =
  | 'STRONG_BUY'
  | 'BUY'
  | 'NEUTRAL'
  | 'SELL'
  | 'STRONG_SELL';

export type NewsSentiment =
  | 'VERY_POSITIVE'
  | 'POSITIVE'
  | 'NEUTRAL'
  | 'NEGATIVE'
  | 'VERY_NEGATIVE';

export type MacroOutlook = 'RISK_ON' | 'NEUTRAL' | 'RISK_OFF';

export interface PriceTargets {
  targetHigh: number | null;
  targetLow: number | null;
  stopLoss: number | null;
}

export interface AISignal {
  score: number; // -100 to 100
  direction: Direction;
  confidence: number; // 0 to 100
  priceTargets: PriceTargets;
  newsSentiment: NewsSentiment;
  macroOutlook: MacroOutlook;
  keyFactors: string[];
  reasoning: string;
}

export interface MacroAsset {
  price: number;
  change: number;
  changePct: string;
  high: number;
  low: number;
}

export type MacroSnapshot = {
  gold: MacroAsset | null;
  crude: MacroAsset | null;
  dxy: MacroAsset | null;
  vix: MacroAsset | null;
  yield10y: MacroAsset | null;
};

export interface SignalEvent {
  ticker: string;
  exchange: string;
  interval: string;
  close: number;
  time: string;
  pine_score: number | null;
  pine_signal: string | null;
  signal: AISignal;
  newsCount: number;
  macroSnapshot: MacroSnapshot;
  processedAt: string;
}

export interface ProcessingEvent {
  ticker: string;
  interval: string;
  close: number;
  time: string;
}

export interface ErrorEvent {
  message: string;
  ticker?: string;
}

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting' | 'error';

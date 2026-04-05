import type { NewsSentiment, MacroOutlook } from '../types';

interface Props {
  newsSentiment: NewsSentiment;
  macroOutlook: MacroOutlook;
  newsCount: number;
  keyFactors: string[];
}

const SENTIMENT_STYLES: Record<NewsSentiment, { label: string; color: string }> = {
  VERY_POSITIVE: { label: 'Very Positive', color: 'text-signal-strong_buy' },
  POSITIVE: { label: 'Positive', color: 'text-signal-buy' },
  NEUTRAL: { label: 'Neutral', color: 'text-signal-neutral' },
  NEGATIVE: { label: 'Negative', color: 'text-signal-sell' },
  VERY_NEGATIVE: { label: 'Very Negative', color: 'text-signal-strong_sell' },
};

const MACRO_STYLES: Record<MacroOutlook, { label: string; color: string }> = {
  RISK_ON: { label: 'Risk On', color: 'text-signal-strong_buy' },
  NEUTRAL: { label: 'Neutral', color: 'text-signal-neutral' },
  RISK_OFF: { label: 'Risk Off', color: 'text-signal-strong_sell' },
};

export function SentimentCard({ newsSentiment, macroOutlook, newsCount, keyFactors }: Props) {
  const sentiment = SENTIMENT_STYLES[newsSentiment];
  const macro = MACRO_STYLES[macroOutlook];

  return (
    <div className="bg-panel-card border border-panel-border rounded-xl p-5 flex flex-col gap-4">
      <h2 className="text-panel-muted text-sm font-semibold uppercase tracking-widest">
        Sentiment & Outlook
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-panel-muted text-xs">News Sentiment</span>
          <span className={`font-bold text-base ${sentiment.color}`}>{sentiment.label}</span>
          <span className="text-panel-muted text-xs">{newsCount} articles</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-panel-muted text-xs">Macro Outlook</span>
          <span className={`font-bold text-base ${macro.color}`}>{macro.label}</span>
        </div>
      </div>

      {keyFactors.length > 0 && (
        <div>
          <p className="text-panel-muted text-xs uppercase tracking-widest mb-2">Key Factors</p>
          <ul className="flex flex-col gap-1">
            {keyFactors.map((factor, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-panel-text">
                <span className="text-blue-400 mt-0.5">▸</span>
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

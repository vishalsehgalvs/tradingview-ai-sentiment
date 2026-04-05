import type { Direction } from '../types';

interface Props {
  score: number;
  direction: Direction;
  confidence: number;
}

const DIRECTION_LABELS: Record<Direction, string> = {
  STRONG_BUY: 'STRONG BUY',
  BUY: 'BUY',
  NEUTRAL: 'NEUTRAL',
  SELL: 'SELL',
  STRONG_SELL: 'STRONG SELL',
};

const DIRECTION_COLORS: Record<Direction, string> = {
  STRONG_BUY: 'text-signal-strong_buy border-signal-strong_buy',
  BUY: 'text-signal-buy border-signal-buy',
  NEUTRAL: 'text-signal-neutral border-signal-neutral',
  SELL: 'text-signal-sell border-signal-sell',
  STRONG_SELL: 'text-signal-strong_sell border-signal-strong_sell',
};

const DIRECTION_BG: Record<Direction, string> = {
  STRONG_BUY: 'bg-signal-strong_buy',
  BUY: 'bg-signal-buy',
  NEUTRAL: 'bg-signal-neutral',
  SELL: 'bg-signal-sell',
  STRONG_SELL: 'bg-signal-strong_sell',
};

export function ScoreMeter({ score, direction, confidence }: Props) {
  // Map score from [-100, 100] to [0, 100] for the progress bar
  const barWidth = ((score + 100) / 200) * 100;

  return (
    <div className="bg-panel-card border border-panel-border rounded-xl p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-panel-muted text-sm font-semibold uppercase tracking-widest">
          AI Score
        </h2>
        <span className="text-panel-muted text-xs">Confidence: {confidence}%</span>
      </div>

      {/* Score value */}
      <div className={`text-6xl font-black text-center ${DIRECTION_COLORS[direction]}`}>
        {score > 0 ? `+${score}` : score}
      </div>

      {/* Score bar */}
      <div className="relative h-3 bg-panel-bg rounded-full overflow-hidden">
        {/* Centre tick */}
        <div className="absolute left-1/2 top-0 w-px h-full bg-panel-border z-10" />
        <div
          className={`absolute top-0 h-full rounded-full transition-all duration-700 ${DIRECTION_BG[direction]}`}
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-panel-muted">
        <span>-100</span>
        <span>0</span>
        <span>+100</span>
      </div>

      {/* Direction badge */}
      <div
        className={`self-center border-2 rounded-lg px-6 py-2 text-lg font-bold tracking-widest ${DIRECTION_COLORS[direction]}`}
      >
        {DIRECTION_LABELS[direction]}
      </div>

      {/* Confidence bar */}
      <div>
        <div className="flex justify-between text-xs text-panel-muted mb-1">
          <span>Confidence</span>
          <span>{confidence}%</span>
        </div>
        <div className="h-1.5 bg-panel-bg rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-700"
            style={{ width: `${confidence}%` }}
          />
        </div>
      </div>
    </div>
  );
}

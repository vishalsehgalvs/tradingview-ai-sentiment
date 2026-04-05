interface Props {
  close: number;
  targetHigh: number | null;
  targetLow: number | null;
  stopLoss: number | null;
}

function formatPrice(price: number | null): string {
  if (price === null) return '—';
  return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 5 });
}

function pctChange(from: number, to: number | null): string {
  if (to === null || from === 0) return '';
  const pct = ((to - from) / from) * 100;
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
}

export function PriceTargets({ close, targetHigh, targetLow, stopLoss }: Props) {
  return (
    <div className="bg-panel-card border border-panel-border rounded-xl p-5">
      <h2 className="text-panel-muted text-sm font-semibold uppercase tracking-widest mb-4">
        Price Targets
      </h2>
      <div className="flex flex-col gap-3">
        {/* Current price */}
        <div className="flex justify-between items-center py-2 border-b border-panel-border">
          <span className="text-panel-muted text-sm">Current Price</span>
          <span className="text-panel-text font-mono font-semibold">{formatPrice(close)}</span>
        </div>

        {/* Target High */}
        <div className="flex justify-between items-center py-2 border-b border-panel-border">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
            <span className="text-panel-muted text-sm">Target High</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-green-400 text-xs">{pctChange(close, targetHigh)}</span>
            <span className="text-panel-text font-mono">{formatPrice(targetHigh)}</span>
          </div>
        </div>

        {/* Target Low */}
        <div className="flex justify-between items-center py-2 border-b border-panel-border">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
            <span className="text-panel-muted text-sm">Target Low</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-yellow-400 text-xs">{pctChange(close, targetLow)}</span>
            <span className="text-panel-text font-mono">{formatPrice(targetLow)}</span>
          </div>
        </div>

        {/* Stop Loss */}
        <div className="flex justify-between items-center py-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
            <span className="text-panel-muted text-sm">Stop Loss</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-red-400 text-xs">{pctChange(close, stopLoss)}</span>
            <span className="text-panel-text font-mono">{formatPrice(stopLoss)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

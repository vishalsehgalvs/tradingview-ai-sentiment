import type { SignalEvent } from '../types';

interface Props {
  history: SignalEvent[];
}

const DIRECTION_COLORS: Record<string, string> = {
  STRONG_BUY: 'text-signal-strong_buy',
  BUY: 'text-signal-buy',
  NEUTRAL: 'text-signal-neutral',
  SELL: 'text-signal-sell',
  STRONG_SELL: 'text-signal-strong_sell',
};

export function SignalHistory({ history }: Props) {
  if (history.length === 0) {
    return (
      <div className="bg-panel-card border border-panel-border rounded-xl p-5">
        <h2 className="text-panel-muted text-sm font-semibold uppercase tracking-widest mb-3">
          Signal History
        </h2>
        <p className="text-panel-muted text-sm text-center py-4">No signals received yet</p>
      </div>
    );
  }

  return (
    <div className="bg-panel-card border border-panel-border rounded-xl p-5">
      <h2 className="text-panel-muted text-sm font-semibold uppercase tracking-widest mb-3">
        Signal History
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-panel-muted text-xs uppercase">
              <th className="text-left py-2 pr-3">Time</th>
              <th className="text-left py-2 pr-3">Ticker</th>
              <th className="text-left py-2 pr-3">TF</th>
              <th className="text-right py-2 pr-3">Close</th>
              <th className="text-right py-2 pr-3">Score</th>
              <th className="text-left py-2">Direction</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item, i) => (
              <tr
                key={`${item.processedAt}-${i}`}
                className="border-t border-panel-border hover:bg-panel-bg transition-colors"
              >
                <td className="py-2 pr-3 text-panel-muted font-mono text-xs">
                  {new Date(item.processedAt).toLocaleTimeString()}
                </td>
                <td className="py-2 pr-3 text-panel-text font-semibold">{item.ticker}</td>
                <td className="py-2 pr-3 text-panel-muted">{item.interval}</td>
                <td className="py-2 pr-3 text-right text-panel-text font-mono">
                  {Number(item.close).toFixed(2)}
                </td>
                <td
                  className={`py-2 pr-3 text-right font-bold ${
                    DIRECTION_COLORS[item.signal.direction]
                  }`}
                >
                  {item.signal.score > 0 ? '+' : ''}
                  {item.signal.score}
                </td>
                <td className={`py-2 font-semibold ${DIRECTION_COLORS[item.signal.direction]}`}>
                  {item.signal.direction.replace('_', ' ')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

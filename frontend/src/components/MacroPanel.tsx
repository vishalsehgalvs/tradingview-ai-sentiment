import type { MacroSnapshot } from '../types';

interface Props {
  macro: MacroSnapshot;
}

const MACRO_LABELS: Record<keyof MacroSnapshot, string> = {
  gold: 'Gold (XAU/USD)',
  crude: 'Brent Crude',
  dxy: 'DXY',
  vix: 'VIX',
  yield10y: '10Y Yield',
};

export function MacroPanel({ macro }: Props) {
  const entries = Object.entries(macro) as [keyof MacroSnapshot, MacroSnapshot[keyof MacroSnapshot]][];

  return (
    <div className="bg-panel-card border border-panel-border rounded-xl p-5">
      <h2 className="text-panel-muted text-sm font-semibold uppercase tracking-widest mb-4">
        Global Macro
      </h2>
      <div className="grid grid-cols-1 gap-2">
        {entries.map(([key, val]) => (
          <div
            key={key}
            className="flex items-center justify-between py-2 border-b border-panel-border last:border-0"
          >
            <span className="text-panel-text text-sm">{MACRO_LABELS[key]}</span>
            {val ? (
              <div className="flex items-center gap-3 text-sm">
                <span className="text-panel-text font-mono">
                  {val.price.toFixed(val.price > 100 ? 2 : 4)}
                </span>
                <span
                  className={`font-semibold ${
                    Number(val.changePct) >= 0 ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {Number(val.changePct) >= 0 ? '+' : ''}
                  {val.changePct}%
                </span>
              </div>
            ) : (
              <span className="text-panel-muted text-xs">N/A</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

import { useSSE } from '../hooks/useSSE';
import { ScoreMeter } from './ScoreMeter';
import { MacroPanel } from './MacroPanel';
import { SentimentCard } from './SentimentCard';
import { PriceTargets } from './PriceTargets';
import { ReasoningCard } from './ReasoningCard';
import { SignalHistory } from './SignalHistory';
import { StatusBar } from './StatusBar';
import type { MacroSnapshot } from '../types';

const EMPTY_MACRO: MacroSnapshot = {
  gold: null,
  crude: null,
  dxy: null,
  vix: null,
  yield10y: null,
};

export function Dashboard() {
  const { status, latestSignal, signalHistory, processing, lastError } = useSSE();

  return (
    <div className="min-h-screen bg-panel-bg text-panel-text flex flex-col">
      {/* Header */}
      <header className="border-b border-panel-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 bg-blue-500 rounded" />
          <h1 className="text-lg font-bold tracking-tight">TradingView AI Sentinel</h1>
        </div>
        {latestSignal && (
          <div className="text-panel-muted text-sm">
            Last signal:{' '}
            <span className="text-panel-text font-semibold">{latestSignal.ticker}</span>
            {' · '}
            <span className="font-mono text-xs">
              {new Date(latestSignal.processedAt).toLocaleTimeString()}
            </span>
          </div>
        )}
      </header>

      <StatusBar status={status} processing={processing} lastError={lastError} />

      <main className="flex-1 p-6">
        {!latestSignal ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
            <p className="text-panel-muted text-center">
              Waiting for a TradingView alert…
              <br />
              <span className="text-xs">
                Fire an alert from your Pine Script indicator to see results here.
              </span>
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left column */}
            <div className="xl:col-span-1 flex flex-col gap-6">
              <ScoreMeter
                score={latestSignal.signal.score}
                direction={latestSignal.signal.direction}
                confidence={latestSignal.signal.confidence}
              />
              <PriceTargets
                close={latestSignal.close}
                targetHigh={latestSignal.signal.priceTargets.targetHigh}
                targetLow={latestSignal.signal.priceTargets.targetLow}
                stopLoss={latestSignal.signal.priceTargets.stopLoss}
              />
            </div>

            {/* Middle column */}
            <div className="xl:col-span-1 flex flex-col gap-6">
              <SentimentCard
                newsSentiment={latestSignal.signal.newsSentiment}
                macroOutlook={latestSignal.signal.macroOutlook}
                newsCount={latestSignal.newsCount}
                keyFactors={latestSignal.signal.keyFactors}
              />
              <MacroPanel macro={latestSignal.macroSnapshot ?? EMPTY_MACRO} />
            </div>

            {/* Right column */}
            <div className="xl:col-span-1 flex flex-col gap-6">
              <ReasoningCard reasoning={latestSignal.signal.reasoning} />
              <SignalHistory history={signalHistory} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

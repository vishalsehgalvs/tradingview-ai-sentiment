import type { ConnectionStatus, ProcessingEvent } from '../types';

interface Props {
  status: ConnectionStatus;
  processing: ProcessingEvent | null;
  lastError: string | null;
}

const STATUS_CONFIG: Record<ConnectionStatus, { dot: string; label: string }> = {
  connecting: { dot: 'bg-yellow-400 animate-pulse', label: 'Connecting…' },
  connected: { dot: 'bg-green-400', label: 'Live' },
  reconnecting: { dot: 'bg-yellow-400 animate-pulse', label: 'Reconnecting…' },
  error: { dot: 'bg-red-500', label: 'Error' },
};

export function StatusBar({ status, processing, lastError }: Props) {
  const config = STATUS_CONFIG[status];

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-panel-card border-b border-panel-border text-sm">
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full inline-block ${config.dot}`} />
        <span className="text-panel-muted">{config.label}</span>
      </div>

      {processing && (
        <div className="flex items-center gap-2 text-yellow-400">
          <svg className="animate-spin w-3 h-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>
            Analysing {processing.ticker} @ {processing.close}…
          </span>
        </div>
      )}

      {lastError && !processing && (
        <span className="text-red-400">{lastError}</span>
      )}
    </div>
  );
}

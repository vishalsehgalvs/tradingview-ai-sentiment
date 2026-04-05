import { useState, useEffect, useRef, useCallback } from 'react';
import type {
  SignalEvent,
  ProcessingEvent,
  ErrorEvent,
  ConnectionStatus,
} from '../types';

const SSE_URL = '/sse/stream';
const MAX_HISTORY = 50;
const RECONNECT_BASE_DELAY_MS = 1_500;
const MAX_RECONNECT_DELAY_MS = 30_000;

export interface UseSSEState {
  status: ConnectionStatus;
  latestSignal: SignalEvent | null;
  signalHistory: SignalEvent[];
  processing: ProcessingEvent | null;
  lastError: string | null;
}

/**
 * Custom hook that opens an SSE connection to the backend and keeps it alive
 * with exponential-backoff reconnection. Exposes the latest signal and history.
 */
export function useSSE(): UseSSEState {
  const [status, setStatus] = useState<ConnectionStatus>('connecting');
  const [latestSignal, setLatestSignal] = useState<SignalEvent | null>(null);
  const [signalHistory, setSignalHistory] = useState<SignalEvent[]>([]);
  const [processing, setProcessing] = useState<ProcessingEvent | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);

  const esRef = useRef<EventSource | null>(null);
  const reconnectAttemptRef = useRef(0);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    setStatus(reconnectAttemptRef.current === 0 ? 'connecting' : 'reconnecting');

    const es = new EventSource(SSE_URL);
    esRef.current = es;

    es.addEventListener('connected', () => {
      if (!mountedRef.current) return;
      reconnectAttemptRef.current = 0;
      setStatus('connected');
      setLastError(null);
    });

    es.addEventListener('processing', (e: MessageEvent) => {
      if (!mountedRef.current) return;
      try {
        const data: ProcessingEvent = JSON.parse(e.data);
        setProcessing(data);
      } catch {
        // Ignore malformed events
      }
    });

    es.addEventListener('signal', (e: MessageEvent) => {
      if (!mountedRef.current) return;
      try {
        const data: SignalEvent = JSON.parse(e.data);
        setLatestSignal(data);
        setProcessing(null);
        setSignalHistory((prev) => [data, ...prev].slice(0, MAX_HISTORY));
      } catch {
        // Ignore malformed events
      }
    });

    es.addEventListener('error', (e: MessageEvent) => {
      if (!mountedRef.current) return;
      try {
        const data: ErrorEvent = JSON.parse(e.data);
        setLastError(data.message);
        setProcessing(null);
      } catch {
        // Ignore malformed events
      }
    });

    // Native EventSource onerror — fires on connection loss
    es.onerror = () => {
      if (!mountedRef.current) return;
      es.close();
      esRef.current = null;

      setStatus('reconnecting');
      reconnectAttemptRef.current += 1;

      const delay = Math.min(
        RECONNECT_BASE_DELAY_MS * 2 ** (reconnectAttemptRef.current - 1),
        MAX_RECONNECT_DELAY_MS
      );

      reconnectTimerRef.current = setTimeout(() => {
        if (mountedRef.current) connect();
      }, delay);
    };
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      esRef.current?.close();
    };
  }, [connect]);

  return { status, latestSignal, signalHistory, processing, lastError };
}

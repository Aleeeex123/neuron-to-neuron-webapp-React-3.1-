import { useCallback, useEffect, useRef, useState } from 'react';
import type { AsyncState, SimParams, SimResult } from '../types';

// Запускает расчёт в Web Worker, состояние: idle / loading / error / success
export function useSimulation() {
  const [state, setState] = useState<AsyncState<SimResult>>({ status: 'idle' });
  const worker = useRef<Worker | null>(null);

  const run = useCallback((params: SimParams) => {
    worker.current?.terminate();
    setState({ status: 'loading' });
    const w = new Worker(new URL('../sim.worker.ts', import.meta.url), { type: 'module' });
    worker.current = w;
    w.onmessage = (e: MessageEvent<SimResult | { error: string }>) => {
      setState('error' in e.data
        ? { status: 'error', message: e.data.error }
        : { status: 'success', data: e.data });
    };
    w.onerror = () => setState({ status: 'error', message: 'Ошибка воркера' });
    w.postMessage(params);
  }, []);

  useEffect(() => () => worker.current?.terminate(), []);

  return { state, run };
}

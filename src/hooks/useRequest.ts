import { useCallback, useEffect, useEffectEvent, useState } from 'react';
import { ApiError } from '../api/ApiError';
import type { RequestState } from '../types/request';

type SettledState<T> = Exclude<RequestState<T>, { status: 'loading' }>;

interface Settled<T> {
  key: string;
  attempt: number;
  state: SettledState<T>;
}

const LOADING = { status: 'loading' } as const;

export function useRequest<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  const isCurrent = settled?.key === key && settled.attempt === attempt;
  const state: RequestState<T> = isCurrent ? settled.state : LOADING;

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  const run = useEffectEvent(load);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    run(signal).then(
      (data) => {
        if (signal.aborted) {
          return;
        }
        setSettled({ key, attempt, state: { status: 'success', data } });
      },
      (error: unknown) => {
        if (signal.aborted) {
          return;
        }
        if (error instanceof ApiError) {
          setSettled({ key, attempt, state: { status: 'error', error: error.kind } });
          return;
        }
        throw error;
      },
    );

    return () => {
      controller.abort();
      setSettled(null);
    };
  }, [key, attempt]);

  return { state, retry };
}

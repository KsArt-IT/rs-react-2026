import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/ApiError';
import { fetchCharacters } from '../api/characters';
import type { CharactersState } from '../types/character';
import { requestKey } from '../utils/requestKey';

type SettledState = Exclude<CharactersState, { status: 'loading' }>;

const LOADING: CharactersState = { status: 'loading' };

export function useCharacters(page: number, search: string) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<{ key: string; state: SettledState } | null>(null);

  const key = requestKey(page, search, attempt);
  const state: CharactersState = settled?.key === key ? settled.state : LOADING;

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    fetchCharacters(page, search, signal).then(
      (data) => {
        if (signal.aborted) {
          return;
        }
        setSettled({ key, state: { status: 'success', data } });
      },
      (error: unknown) => {
        if (signal.aborted) {
          return;
        }
        if (error instanceof ApiError) {
          setSettled({ key, state: { status: 'error', error: error.kind } });
          return;
        }
        throw error;
      },
    );

    return () => {
      controller.abort();
      setSettled(null);
    };
  }, [page, search, key]);

  return { state, retry };
}

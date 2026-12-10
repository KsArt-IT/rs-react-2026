import { useEffect, useState } from 'react';
import { fetchCurrentWeather, geocodeCity } from '../api/weather';
import type { SearchParams, SearchState } from '../types/search';
import type { Units } from '../types/weather';
import { reportError } from '../utils/errors';

const IDLE: SearchState = { status: 'idle' };

type SettledState = Extract<SearchState, { status: 'success' | 'notFound' | 'error' }>;

interface Answer {
  params: SearchParams;
  state: SettledState;
}

export function useWeatherSearch({ query, units, requestId }: SearchParams): SearchState {
  const [answer, setAnswer] = useState<Answer | null>(null);

  useEffect(() => {
    if (query === '') {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const params: SearchParams = { query, units, requestId };

    void searchWeather(query, units, signal).then(
      (state) => {
        if (!signal.aborted) {
          setAnswer({ params, state });
        }
      },
      (error: unknown) => {
        if (!signal.aborted) {
          setAnswer({ params, state: { status: 'error', error: reportError(error) } });
        }
      },
    );

    return () => controller.abort();
  }, [query, units, requestId]);

  if (query === '') {
    return IDLE;
  }
  if (!isAnswerFor(answer, { query, units, requestId })) {
    return { status: 'loading', query };
  }
  return answer.state;
}

async function searchWeather(
  query: string,
  units: Units,
  signal: AbortSignal,
): Promise<SettledState> {
  const location = await geocodeCity(query, signal);
  signal.throwIfAborted();
  if (location === null) {
    return { status: 'notFound', query };
  }
  const weather = await fetchCurrentWeather(location.latitude, location.longitude, units, signal);
  return { status: 'success', data: { ...location, units, weather } };
}

function isAnswerFor(
  answer: Answer | null,
  { query, units, requestId }: SearchParams,
): answer is Answer {
  return (
    answer !== null &&
    answer.params.query === query &&
    answer.params.units === units &&
    answer.params.requestId === requestId
  );
}

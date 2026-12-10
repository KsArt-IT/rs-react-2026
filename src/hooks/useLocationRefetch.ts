import { useEffect } from 'react';
import { fetchCurrentWeather } from '../api/weather';
import type { SavedLocation, SavedLocationsActions } from '../types/weather';
import { reportError } from '../utils/errors';

type RefetchCallbacks = Pick<SavedLocationsActions, 'completeRefetch' | 'failRefetch'>;

export function useLocationRefetch(
  item: SavedLocation,
  { completeRefetch, failRefetch }: RefetchCallbacks,
): void {
  const { id, status, latitude, longitude, units } = item;

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    void fetchCurrentWeather(latitude, longitude, units, signal).then(
      (weather) => {
        if (!signal.aborted) {
          completeRefetch(id, units, weather);
        }
      },
      (error: unknown) => {
        if (!signal.aborted) {
          failRefetch(id, reportError(error));
        }
      },
    );

    return () => controller.abort();
  }, [id, status, latitude, longitude, units, completeRefetch, failRefetch]);
}

import { useEffect, useReducer, useState } from 'react';
import { SAVED_LOCATIONS_KEY } from '../constants/storageKeys';
import { savedLocationsReducer } from '../state/savedLocationsReducer';
import { normalizeStored, parseSavedLocations } from '../state/savedLocationsStorage';
import type { SavedLocationsActions, SavedLocationsState } from '../types/weather';
import { useLocalStorage } from './useLocalStorage';

export function useSavedLocations(): {
  items: SavedLocationsState;
  actions: SavedLocationsActions;
} {
  const { initialValue, save } = useLocalStorage<SavedLocationsState>(
    SAVED_LOCATIONS_KEY,
    [],
    parseSavedLocations,
  );
  const [items, dispatch] = useReducer(savedLocationsReducer, initialValue, normalizeStored);

  useEffect(() => {
    save(items);
  }, [items, save]);

  const [actions] = useState<SavedLocationsActions>(() => ({
    add: (location) => dispatch({ type: 'add', location }),
    remove: (id) => dispatch({ type: 'remove', id }),
    startRefetch: (id) => dispatch({ type: 'refetchStart', id }),
    completeRefetch: (id, units, weather) =>
      dispatch({ type: 'refetchSuccess', id, units, weather }),
    failRefetch: (id, error) => dispatch({ type: 'refetchFailure', id, error }),
  }));

  return { items, actions };
}

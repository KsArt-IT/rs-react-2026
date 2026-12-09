import type { SavedLocation, SavedLocationsAction, SavedLocationsState } from '../types/weather';

export function savedLocationsReducer(
  state: SavedLocationsState,
  action: SavedLocationsAction,
): SavedLocationsState {
  switch (action.type) {
    case 'add': {
      const added: SavedLocation = { ...action.location, status: 'success' };
      return [added, ...state.filter((item) => item.id !== action.location.id)];
    }

    case 'remove': {
      if (!state.some((item) => item.id === action.id)) {
        return state;
      }
      return state.filter((item) => item.id !== action.id);
    }

    case 'refetchStart': {
      return updateItem(
        state,
        action.id,
        (item) => item.status !== 'loading',
        (item) => ({ ...withoutError(item), status: 'loading' }),
      );
    }

    case 'refetchSuccess': {
      return updateItem(
        state,
        action.id,
        (item) => item.status === 'loading' && item.units === action.units,
        (item) => ({ ...withoutError(item), status: 'success', weather: action.weather }),
      );
    }

    case 'refetchFailure': {
      return updateItem(
        state,
        action.id,
        (item) => item.status === 'loading',
        (item) => ({ ...item, status: 'error', error: action.error }),
      );
    }

    default: {
      return assertNever(action);
    }
  }
}

function updateItem(
  state: SavedLocationsState,
  id: string,
  canUpdate: (item: SavedLocation) => boolean,
  update: (item: SavedLocation) => SavedLocation,
): SavedLocationsState {
  const index = state.findIndex((item) => item.id === id);
  if (index === -1) {
    return state;
  }

  const item = state[index];
  if (!canUpdate(item)) {
    return state;
  }

  const next = [...state];
  next[index] = update(item);
  return next;
}

function withoutError(item: SavedLocation): SavedLocation {
  const { error: _removed, ...rest } = item;
  return rest;
}

function assertNever(value: never): never {
  throw new Error(`Unhandled action: ${JSON.stringify(value)}`);
}

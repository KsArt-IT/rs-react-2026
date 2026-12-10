import type { SavedLocation, SavedLocationsState, Status, Units, Weather } from '../types/weather';
import { STATUSES, UNITS } from '../types/weather';
import { isFiniteNumber, isRecord } from '../utils/guards';

export function parseSavedLocations(raw: unknown): SavedLocation[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seenIds = new Set<string>();
  return raw.filter((item): item is SavedLocation => {
    if (!isSavedLocation(item) || seenIds.has(item.id)) {
      return false;
    }
    seenIds.add(item.id);
    return true;
  });
}

export function isSavedLocation(value: unknown): value is SavedLocation {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    isFiniteNumber(value.latitude) &&
    isFiniteNumber(value.longitude) &&
    isUnits(value.units) &&
    isStatus(value.status) &&
    (value.weather === undefined || isWeather(value.weather)) &&
    (value.error === undefined || typeof value.error === 'string')
  );
}

export function normalizeStored(items: readonly SavedLocation[]): SavedLocationsState {
  return items.map((item) => {
    if (item.status !== 'loading' && item.status !== 'error') {
      return item;
    }
    const { error: _previousError, ...rest } = item;
    return { ...rest, status: 'idle' };
  });
}

function isUnits(value: unknown): value is Units {
  return UNITS.some((units) => units === value);
}

function isStatus(value: unknown): value is Status {
  return STATUSES.some((status) => status === value);
}

function isWeather(value: unknown): value is Weather {
  return (
    isRecord(value) &&
    isFiniteNumber(value.temp) &&
    isFiniteNumber(value.code) &&
    isFiniteNumber(value.fetchedAt)
  );
}

import { act, renderHook } from '@testing-library/react';
import { SAVED_LOCATIONS_KEY } from '../constants/storageKeys';
import type { NewSavedLocation, SavedLocation } from '../types/weather';
import { useSavedLocations } from './useSavedLocations';

const oldWeather = Object.freeze({ temp: 70, code: 1, fetchedAt: 1_700_000_000_000 });
const freshWeather = Object.freeze({ temp: 72, code: 2, fetchedAt: 1_700_000_600_000 });

const london: NewSavedLocation = Object.freeze({
  id: '2643743',
  name: 'London',
  latitude: 51.50853,
  longitude: -0.12574,
  units: 'imperial',
  weather: oldWeather,
});

const paris: NewSavedLocation = Object.freeze({
  id: '2988507',
  name: 'Paris',
  latitude: 48.85341,
  longitude: 2.3488,
  units: 'metric',
  weather: oldWeather,
});

function store(value: unknown): void {
  localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify(value));
}

function stored(): unknown {
  return JSON.parse(localStorage.getItem(SAVED_LOCATIONS_KEY) ?? 'null');
}

beforeEach(() => {
  localStorage.clear();
});

describe('useSavedLocations: start', () => {
  it('starts with an empty list and writes [] when nothing is stored', () => {
    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.items).toEqual([]);
    expect(stored()).toEqual([]);
  });

  it('restores the stored list, normalizes it and writes the cleaned list back', () => {
    const loadingLondon: SavedLocation = { ...london, status: 'loading' };
    const brokenItem = { ...paris, status: 'success', name: undefined };
    store([loadingLondon, brokenItem]);

    const { result } = renderHook(() => useSavedLocations());

    const expected = [{ ...london, status: 'idle' }];
    expect(result.current.items).toEqual(expected);
    expect(stored()).toEqual(expected);
  });
});

describe('useSavedLocations: actions', () => {
  it('adds a city with the success status', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => result.current.actions.add(london));

    expect(result.current.items).toEqual([{ ...london, status: 'success' }]);
  });

  it('removes the given city', () => {
    const { result } = renderHook(() => useSavedLocations());
    act(() => result.current.actions.add(paris));
    act(() => result.current.actions.add(london));

    act(() => result.current.actions.remove(paris.id));

    expect(result.current.items).toEqual([{ ...london, status: 'success' }]);
  });

  it('runs a successful refetch: loading, then success with the new weather', () => {
    const { result } = renderHook(() => useSavedLocations());
    act(() => result.current.actions.add(london));

    act(() => result.current.actions.startRefetch(london.id));
    expect(result.current.items[0].status).toBe('loading');

    act(() => result.current.actions.completeRefetch(london.id, 'imperial', freshWeather));
    expect(result.current.items).toEqual([{ ...london, status: 'success', weather: freshWeather }]);
  });

  it('runs a failed refetch: loading, then error with the message and the old weather', () => {
    const { result } = renderHook(() => useSavedLocations());
    act(() => result.current.actions.add(london));

    act(() => result.current.actions.startRefetch(london.id));
    expect(result.current.items[0].status).toBe('loading');

    act(() => result.current.actions.failRefetch(london.id, 'Network error'));
    expect(result.current.items).toEqual([{ ...london, status: 'error', error: 'Network error' }]);
  });
});

describe('useSavedLocations: contract', () => {
  it('keeps the same actions object after the list changes', () => {
    const { result } = renderHook(() => useSavedLocations());
    const first = result.current.actions;

    act(() => result.current.actions.add(london));

    expect(result.current.actions).toBe(first);
  });

  it('keeps every change after a remount (page reload)', () => {
    const first = renderHook(() => useSavedLocations());
    act(() => first.result.current.actions.add(paris));
    act(() => first.result.current.actions.add(london));
    act(() => first.result.current.actions.remove(paris.id));
    first.unmount();

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.items).toEqual([{ ...london, status: 'success' }]);
  });
});

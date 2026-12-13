import type { SavedLocation } from '../types/weather';
import { isSavedLocation, normalizeStored, parseSavedLocations } from './savedLocationsStorage';

const weather = Object.freeze({ temp: 21, code: 1, fetchedAt: 1_700_000_000_000 });

const valid: SavedLocation = Object.freeze({
  id: '2643743',
  name: 'London',
  latitude: 51.50853,
  longitude: -0.12574,
  units: 'metric',
  weather,
  status: 'success',
});

const { weather: _weather, ...withoutWeather } = valid;

describe('isSavedLocation: accepts', () => {
  it.each([
    ['a full item', valid],
    ['an item without weather', withoutWeather],
    ['an item with an error message', { ...valid, status: 'error', error: 'Network error' }],
  ])('%s', (_case, value) => {
    expect(isSavedLocation(value)).toBe(true);
  });
});

describe('isSavedLocation: rejects', () => {
  it.each<[string, unknown]>([
    ['null', null],
    ['an array', [valid]],
    ['a string', 'London'],
    ['a numeric id', { ...valid, id: 2_643_743 }],
    ['a missing name', { ...valid, name: undefined }],
    ['a non-numeric latitude', { ...valid, latitude: '51.50853' }],
    ['a NaN latitude', { ...valid, latitude: Number.NaN }],
    ['an infinite longitude', { ...valid, longitude: Number.POSITIVE_INFINITY }],
    ['unknown units', { ...valid, units: 'kelvin' }],
    ['an unknown status', { ...valid, status: 'done' }],
    ['weather that is not an object', { ...valid, weather: 21 }],
    ['weather without temp', { ...valid, weather: { ...weather, temp: undefined } }],
    ['weather with a string code', { ...valid, weather: { ...weather, code: '1' } }],
    ['weather without fetchedAt', { ...valid, weather: { ...weather, fetchedAt: undefined } }],
    ['a non-string error', { ...valid, status: 'error', error: 500 }],
  ])('%s', (_case, value) => {
    expect(isSavedLocation(value)).toBe(false);
  });
});

describe('parseSavedLocations', () => {
  it.each<[string, unknown]>([
    ['null', null],
    ['an object', { items: [valid] }],
  ])('returns an empty list for %s', (_case, raw) => {
    expect(parseSavedLocations(raw)).toEqual([]);
  });

  it('keeps valid items in order and drops invalid ones', () => {
    const paris = { ...valid, id: '2988507', name: 'Paris' };

    const result = parseSavedLocations([valid, { ...valid, id: 1 }, null, paris]);

    expect(result).toEqual([valid, paris]);
  });

  it('drops repeated ids and keeps the first item', () => {
    const olderLondon = { ...valid, units: 'imperial' };

    const result = parseSavedLocations([valid, olderLondon]);

    expect(result).toEqual([valid]);
  });

  it('does not let an invalid item take the id of a valid one', () => {
    const broken = { ...valid, units: 'kelvin' };

    const result = parseSavedLocations([broken, valid]);

    expect(result).toEqual([valid]);
  });
});

describe('normalizeStored', () => {
  it('turns loading into idle and keeps the cached weather', () => {
    const loading: SavedLocation = Object.freeze({ ...valid, status: 'loading' });

    expect(normalizeStored([loading])).toStrictEqual([{ ...valid, status: 'idle' }]);
  });

  it('turns error into idle and removes the error', () => {
    const failed: SavedLocation = Object.freeze({
      ...valid,
      status: 'error',
      error: 'Network error',
    });

    expect(normalizeStored([failed])).toStrictEqual([{ ...valid, status: 'idle' }]);
  });

  it.each(['idle', 'success'] as const)('keeps a %s item as the same object', (status) => {
    const item: SavedLocation = Object.freeze({ ...valid, status });

    expect(normalizeStored([item])[0]).toBe(item);
  });
});

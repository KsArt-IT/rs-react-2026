import type { SavedLocation, SavedLocationsState } from '../types/weather';
import { savedLocationsReducer } from './savedLocationsReducer';

const weather = Object.freeze({ temp: 21, code: 1, fetchedAt: 1_700_000_000_000 });
const freshWeather = Object.freeze({ temp: 70, code: 3, fetchedAt: 1_700_000_600_000 });

function makeLocation(overrides: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '2643743',
    name: 'London',
    latitude: 51.50853,
    longitude: -0.12574,
    units: 'metric',
    weather,
    status: 'success',
    ...overrides,
  };
}

const london = makeLocation();
const paris = makeLocation({ id: '2988507', name: 'Paris', latitude: 48.85341, longitude: 2.3488 });
const tokyo = makeLocation({
  id: '1850147',
  name: 'Tokyo',
  latitude: 35.6895,
  longitude: 139.69171,
});

const londonFromSearch = Object.freeze({
  id: london.id,
  name: london.name,
  latitude: london.latitude,
  longitude: london.longitude,
  units: 'imperial',
  weather: freshWeather,
});

const londonAfterSave: SavedLocation = { ...londonFromSearch, status: 'success' };

function makeState(...items: SavedLocation[]): SavedLocationsState {
  return Object.freeze(items.map((item) => freezeLocation(item)));
}

function freezeLocation(item: SavedLocation): SavedLocation {
  if (item.weather) {
    Object.freeze(item.weather);
  }
  return Object.freeze(item);
}

describe('savedLocationsReducer: remove', () => {
  it('removes the item with the given id and keeps the others as the same objects', () => {
    const state = makeState(london, paris, tokyo);

    const next = savedLocationsReducer(state, { type: 'remove', id: paris.id });

    expect(next).toHaveLength(2);
    expect(next[0]).toBe(london);
    expect(next[1]).toBe(tokyo);
  });

  it('returns the same state for an unknown id', () => {
    const state = makeState(london, paris);

    const next = savedLocationsReducer(state, { type: 'remove', id: 'unknown' });

    expect(next).toBe(state);
  });
});

describe('savedLocationsReducer: refetchStart transitions', () => {
  it.each(['idle', 'success'] as const)(
    'moves %s to loading and keeps the cached weather',
    (status) => {
      const state = makeState(makeLocation({ status }));

      const [item] = savedLocationsReducer(state, { type: 'refetchStart', id: london.id });

      expect(item.status).toBe('loading');
      expect(item.weather).toEqual(weather);
    },
  );

  it('moves error to loading, clears the error and keeps the cached weather', () => {
    const state = makeState(makeLocation({ status: 'error', error: 'Network error' }));

    const [item] = savedLocationsReducer(state, { type: 'refetchStart', id: london.id });

    expect(item.status).toBe('loading');
    expect(item).not.toHaveProperty('error');
    expect(item.weather).toEqual(weather);
  });

  it('changes only the target item and keeps its position', () => {
    const state = makeState(london, paris, tokyo);

    const next = savedLocationsReducer(state, { type: 'refetchStart', id: paris.id });

    expect(next.map((item) => item.id)).toEqual([london.id, paris.id, tokyo.id]);
    expect(next[0]).toBe(london);
    expect(next[1]).not.toBe(paris);
    expect(next[2]).toBe(tokyo);
  });
});

describe('savedLocationsReducer: refetchStart guards', () => {
  it('returns the same state when the item is already loading (double click)', () => {
    const state = makeState(makeLocation({ status: 'loading' }));

    const next = savedLocationsReducer(state, { type: 'refetchStart', id: london.id });

    expect(next).toBe(state);
  });

  it('returns the same state for an unknown id', () => {
    const state = makeState(london);

    const next = savedLocationsReducer(state, { type: 'refetchStart', id: 'unknown' });

    expect(next).toBe(state);
  });
});

describe('savedLocationsReducer: add', () => {
  it('puts a new city first with the success status and keeps the others as the same objects', () => {
    const state = makeState(paris, tokyo);

    const next = savedLocationsReducer(state, { type: 'add', location: londonFromSearch });

    expect(next).toEqual([londonAfterSave, paris, tokyo]);
    expect(next[1]).toBe(paris);
    expect(next[2]).toBe(tokyo);
  });

  it('overwrites a duplicate, clears its error and moves it to the top without duplicating', () => {
    const state = makeState(
      paris,
      makeLocation({ status: 'error', error: 'Network error' }),
      tokyo,
    );

    const next = savedLocationsReducer(state, { type: 'add', location: londonFromSearch });

    expect(next).toEqual([londonAfterSave, paris, tokyo]);
  });

  it('overwrites a duplicate that is still loading and moves it to the top', () => {
    const state = makeState(paris, makeLocation({ status: 'loading' }));

    const next = savedLocationsReducer(state, { type: 'add', location: londonFromSearch });

    expect(next).toEqual([londonAfterSave, paris]);
  });
});

describe('savedLocationsReducer: refetchSuccess', () => {
  it('moves loading to success with the new weather', () => {
    const state = makeState(paris, makeLocation({ status: 'loading' }));

    const next = savedLocationsReducer(state, {
      type: 'refetchSuccess',
      id: london.id,
      units: 'metric',
      weather: freshWeather,
    });

    expect(next).toEqual([paris, { ...london, status: 'success', weather: freshWeather }]);
    expect(next[0]).toBe(paris);
  });

  it.each(['idle', 'success', 'error'] as const)(
    'ignores the response when the item is %s',
    (status) => {
      const state = makeState(makeLocation({ status }));

      const next = savedLocationsReducer(state, {
        type: 'refetchSuccess',
        id: london.id,
        units: 'metric',
        weather: freshWeather,
      });

      expect(next).toBe(state);
    },
  );

  it('ignores the response for an unknown id', () => {
    const state = makeState(makeLocation({ status: 'loading' }));

    const next = savedLocationsReducer(state, {
      type: 'refetchSuccess',
      id: 'unknown',
      units: 'metric',
      weather: freshWeather,
    });

    expect(next).toBe(state);
  });
});

describe('savedLocationsReducer: refetchSuccess units guard', () => {
  it('ignores a response requested in other units than the item has', () => {
    const state = makeState(makeLocation({ status: 'loading', units: 'imperial' }));

    const next = savedLocationsReducer(state, {
      type: 'refetchSuccess',
      id: london.id,
      units: 'metric',
      weather,
    });

    expect(next).toBe(state);
  });
});

describe('savedLocationsReducer: refetchFailure', () => {
  it('moves loading to error with the message and keeps the cached weather', () => {
    const state = makeState(paris, makeLocation({ status: 'loading' }));

    const next = savedLocationsReducer(state, {
      type: 'refetchFailure',
      id: london.id,
      error: 'Network error',
    });

    expect(next).toEqual([paris, { ...london, status: 'error', error: 'Network error' }]);
    expect(next[0]).toBe(paris);
  });

  it.each(['idle', 'success', 'error'] as const)(
    'ignores the failure when the item is %s',
    (status) => {
      const state = makeState(makeLocation({ status }));

      const next = savedLocationsReducer(state, {
        type: 'refetchFailure',
        id: london.id,
        error: 'Network error',
      });

      expect(next).toBe(state);
    },
  );

  it('ignores the failure for an unknown id', () => {
    const state = makeState(makeLocation({ status: 'loading' }));

    const next = savedLocationsReducer(state, {
      type: 'refetchFailure',
      id: 'unknown',
      error: 'Network error',
    });

    expect(next).toBe(state);
  });
});

import { act, renderHook } from '@testing-library/react';
import { fetchCurrentWeather } from '../api/weather';
import { UNKNOWN_ERROR } from '../constants/messages';
import { deferred } from '../test/deferred';
import type { Deferred } from '../test/deferred';
import type { SavedLocation, Status, Weather } from '../types/weather';
import { UserFacingError } from '../utils/errors';
import { useLocationRefetch } from './useLocationRefetch';

vi.mock('../api/weather', () => ({ fetchCurrentWeather: vi.fn() }));
const fetchMock = vi.mocked(fetchCurrentWeather);

const oldWeather: Weather = Object.freeze({ temp: 70, code: 1, fetchedAt: 1_700_000_000_000 });
const freshWeather: Weather = Object.freeze({ temp: 72, code: 2, fetchedAt: 1_700_000_600_000 });

function makeItem(status: Status): SavedLocation {
  return {
    id: '2643743',
    name: 'London',
    latitude: 51.50853,
    longitude: -0.12574,
    units: 'imperial',
    weather: oldWeather,
    status,
  };
}

let request: Deferred<Weather>;
const completeRefetch = vi.fn();
const failRefetch = vi.fn();

function renderRefetch(item: SavedLocation) {
  return renderHook(
    ({ current }) => useLocationRefetch(current, { completeRefetch, failRefetch }),
    { initialProps: { current: item } },
  );
}

function requestSignal(): AbortSignal {
  return fetchMock.mock.calls[0][3];
}

async function resolveRequest(weather: Weather): Promise<void> {
  await act(async () => {
    request.resolve(weather);
    await request.promise;
  });
}

async function rejectRequest(reason: unknown): Promise<void> {
  await act(async () => {
    request.reject(reason);
    await request.promise.catch(() => {});
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  request = deferred<Weather>();
  fetchMock.mockReturnValue(request.promise);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocationRefetch: when it requests', () => {
  it.each(['idle', 'success', 'error'] as const)(
    'sends nothing on mount for a %s item',
    (status) => {
      renderRefetch(makeItem(status));

      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('requests the weather at the item point in its own units when the item is loading', () => {
    renderRefetch(makeItem('loading'));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(51.50853, -0.12574, 'imperial', expect.any(AbortSignal));
  });

  it('keeps one request when rerendered with a new item object and new callbacks object', () => {
    const { rerender } = renderRefetch(makeItem('loading'));

    rerender({ current: makeItem('loading') });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('useLocationRefetch: result', () => {
  it('reports the new weather with the item units', async () => {
    renderRefetch(makeItem('loading'));

    await resolveRequest(freshWeather);

    expect(completeRefetch).toHaveBeenCalledWith('2643743', 'imperial', freshWeather);
    expect(failRefetch).not.toHaveBeenCalled();
  });

  it('reports the message of a user-facing failure', async () => {
    renderRefetch(makeItem('loading'));

    await rejectRequest(new UserFacingError('The weather service is unavailable.'));

    expect(failRefetch).toHaveBeenCalledWith('2643743', 'The weather service is unavailable.');
    expect(completeRefetch).not.toHaveBeenCalled();
  });

  it('reports a generic message and logs the original for an unexpected failure (a bug)', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const bug = new TypeError("Cannot read properties of undefined (reading 'temp')");
    renderRefetch(makeItem('loading'));

    await rejectRequest(bug);

    expect(failRefetch).toHaveBeenCalledWith('2643743', UNKNOWN_ERROR);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(bug);
  });
});

describe('useLocationRefetch: cancellation', () => {
  it('aborts on unmount and reports nothing when the request then fails with the abort reason', async () => {
    const { unmount } = renderRefetch(makeItem('loading'));

    unmount();
    const signal = requestSignal();
    await rejectRequest(signal.reason);

    expect(signal.aborted).toBe(true);
    expect(failRefetch).not.toHaveBeenCalled();
  });

  it('reports nothing when the weather still arrives after unmount', async () => {
    const { unmount } = renderRefetch(makeItem('loading'));

    unmount();
    await resolveRequest(freshWeather);

    expect(completeRefetch).not.toHaveBeenCalled();
  });

  it('aborts the request when the item leaves loading (e.g. re-saved from the search)', () => {
    const { rerender } = renderRefetch(makeItem('loading'));

    rerender({ current: makeItem('success') });

    expect(requestSignal().aborted).toBe(true);
  });
});

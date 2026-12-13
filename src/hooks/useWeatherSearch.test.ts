import { act, renderHook } from '@testing-library/react';
import { fetchCurrentWeather, geocodeCity } from '../api/weather';
import { UNKNOWN_ERROR } from '../constants/messages';
import type { Deferred } from '../test/deferred';
import { deferred } from '../test/deferred';
import type { SearchParams } from '../types/search';
import type { GeoLocation, Weather } from '../types/weather';
import { UserFacingError } from '../utils/errors';
import { useWeatherSearch } from './useWeatherSearch';

vi.mock('../api/weather', () => ({ geocodeCity: vi.fn(), fetchCurrentWeather: vi.fn() }));
const geocodeMock = vi.mocked(geocodeCity);
const forecastMock = vi.mocked(fetchCurrentWeather);

const paris: GeoLocation = Object.freeze({
  id: '2988507',
  name: 'Paris',
  latitude: 48.85341,
  longitude: 2.3488,
});
const parisWeather: Weather = Object.freeze({ temp: 64, code: 2, fetchedAt: 1_700_000_000_000 });

const parisSearch: SearchParams = { query: 'Paris', units: 'imperial', requestId: 1 };

let geocodeRequests: Deferred<GeoLocation | null>[];
let forecastRequests: Deferred<Weather>[];

function renderSearch(params: SearchParams) {
  return renderHook(({ current }) => useWeatherSearch(current), {
    initialProps: { current: params },
  });
}

function geocodeSignal(call = 0): AbortSignal {
  return geocodeMock.mock.calls[call][1];
}

async function resolveRequest<T>(request: Deferred<T>, value: T): Promise<void> {
  await act(async () => {
    request.resolve(value);
    await request.promise;
  });
}

async function rejectRequest<T>(request: Deferred<T>, reason: unknown): Promise<void> {
  await act(async () => {
    request.reject(reason);
    await request.promise.catch(() => {});
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  geocodeRequests = [];
  forecastRequests = [];
  geocodeMock.mockImplementation(() => {
    const request = deferred<GeoLocation | null>();
    geocodeRequests.push(request);
    return request.promise;
  });
  forecastMock.mockImplementation(() => {
    const request = deferred<Weather>();
    forecastRequests.push(request);
    return request.promise;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useWeatherSearch: when it searches', () => {
  it('is idle and sends nothing before the first search', () => {
    const { result } = renderSearch({ query: '', units: 'metric', requestId: 0 });

    expect(result.current).toStrictEqual({ status: 'idle' });
    expect(geocodeMock).not.toHaveBeenCalled();
  });

  it('is loading with the submitted query and looks the city up by it', () => {
    const { result } = renderSearch(parisSearch);

    expect(result.current).toStrictEqual({ status: 'loading', query: 'Paris' });
    expect(geocodeMock).toHaveBeenCalledExactlyOnceWith('Paris', expect.any(AbortSignal));
  });

  it.each<[string, Partial<SearchParams>]>([
    ['requestId (the same city submitted again)', { requestId: 2 }],
    ['query', { query: 'Atlantis' }],
    ['units', { units: 'metric' }],
  ])(
    'starts a new search and hides the previous result when only %s changes',
    async (_case, change) => {
      const { result, rerender } = renderSearch(parisSearch);
      await resolveRequest(geocodeRequests[0], paris);
      await resolveRequest(forecastRequests[0], parisWeather);
      const next = { ...parisSearch, ...change };

      rerender({ current: next });

      expect(result.current).toStrictEqual({ status: 'loading', query: next.query });
      expect(geocodeMock).toHaveBeenCalledTimes(2);
    },
  );

  it('keeps one request when rerendered with a new params object with the same values', () => {
    const { rerender } = renderSearch(parisSearch);

    rerender({ current: { ...parisSearch } });

    expect(geocodeMock).toHaveBeenCalledTimes(1);
  });
});

describe('useWeatherSearch: answer', () => {
  it('asks for the weather at the found place in the submitted units and returns the place with its weather', async () => {
    const { result } = renderSearch(parisSearch);

    await resolveRequest(geocodeRequests[0], paris);

    expect(forecastMock).toHaveBeenCalledExactlyOnceWith(
      48.85341,
      2.3488,
      'imperial',
      geocodeSignal(),
    );
    expect(result.current).toStrictEqual({ status: 'loading', query: 'Paris' });

    await resolveRequest(forecastRequests[0], parisWeather);

    expect(result.current).toStrictEqual({
      status: 'success',
      data: { ...paris, units: 'imperial', weather: parisWeather },
    });
  });

  it('reports notFound with the searched query, not an error', async () => {
    const { result } = renderSearch({ ...parisSearch, query: 'Atlantis' });

    await resolveRequest(geocodeRequests[0], null);

    expect(result.current).toStrictEqual({ status: 'notFound', query: 'Atlantis' });
  });
});

describe('useWeatherSearch: errors', () => {
  it('reports the text of a failed city lookup', async () => {
    const { result } = renderSearch(parisSearch);

    await rejectRequest(geocodeRequests[0], new UserFacingError('No connection.'));

    expect(result.current).toStrictEqual({ status: 'error', error: 'No connection.' });
  });

  it('reports the text of a failed weather request', async () => {
    const { result } = renderSearch(parisSearch);
    await resolveRequest(geocodeRequests[0], paris);

    await rejectRequest(forecastRequests[0], new UserFacingError('Service unavailable.'));

    expect(result.current).toStrictEqual({ status: 'error', error: 'Service unavailable.' });
  });

  it('reports a generic text and logs the original for an unexpected failure (a bug)', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const bug = new TypeError("Cannot read properties of undefined (reading 'latitude')");
    const { result } = renderSearch(parisSearch);

    await rejectRequest(geocodeRequests[0], bug);

    expect(result.current).toStrictEqual({ status: 'error', error: UNKNOWN_ERROR });
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(bug);
  });
});

describe('useWeatherSearch: cancellation', () => {
  it('aborts the running search on unmount', () => {
    const { unmount } = renderSearch(parisSearch);

    unmount();

    expect(geocodeSignal().aborted).toBe(true);
  });

  it('does not ask for the weather when the city of a replaced search is found late', async () => {
    const { rerender } = renderSearch(parisSearch);
    rerender({ current: { ...parisSearch, requestId: 2 } });

    await resolveRequest(geocodeRequests[0], paris);

    expect(forecastMock).not.toHaveBeenCalled();
  });

  it('ignores late weather of a replaced search', async () => {
    const { result, rerender } = renderSearch(parisSearch);
    await resolveRequest(geocodeRequests[0], paris);
    rerender({ current: { ...parisSearch, query: 'Atlantis', requestId: 2 } });
    await resolveRequest(geocodeRequests[1], null);

    await resolveRequest(forecastRequests[0], parisWeather);

    expect(result.current).toStrictEqual({ status: 'notFound', query: 'Atlantis' });
  });

  it('ignores a late failure of a replaced search', async () => {
    const { result, rerender } = renderSearch(parisSearch);
    rerender({ current: { ...parisSearch, query: 'Atlantis', requestId: 2 } });
    await resolveRequest(geocodeRequests[1], null);

    await rejectRequest(geocodeRequests[0], geocodeSignal(0).reason);

    expect(result.current).toStrictEqual({ status: 'notFound', query: 'Atlantis' });
  });
});

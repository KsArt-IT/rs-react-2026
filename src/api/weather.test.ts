import type { MockInstance } from 'vitest';
import { NETWORK_ERROR, SERVICE_ERROR } from '../constants/messages';
import { UserFacingError } from '../utils/errors';
import { fetchCurrentWeather, geocodeCity } from './weather';

const NOW = 1_700_000_000_000;

const londonResult = { id: 2_643_743, name: 'London', latitude: 51.50853, longitude: -0.12574 };
const currentWeather = { current: { temperature_2m: 70.2, weather_code: 3 } };

let fetchMock: MockInstance<typeof fetch>;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function responseWithFailingBody(error: unknown): Response {
  const response = jsonResponse({});
  vi.spyOn(response, 'json').mockRejectedValue(error);
  return response;
}

function requestedUrl(): URL {
  return new URL(String(fetchMock.mock.calls[0][0]));
}

function signal(): AbortSignal {
  return new AbortController().signal;
}

beforeEach(() => {
  fetchMock = vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Unexpected request'));
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('geocodeCity: request and result', () => {
  it('asks the geocoding API for one result by name and passes the signal', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [londonResult] }));
    const abortSignal = signal();

    await geocodeCity('New York', abortSignal);

    const url = requestedUrl();
    expect(url.origin + url.pathname).toBe('https://geocoding-api.open-meteo.com/v1/search');
    expect(url.searchParams.get('name')).toBe('New York');
    expect(url.searchParams.get('count')).toBe('1');
    expect(fetchMock.mock.calls[0][1]).toEqual({ signal: abortSignal });
  });

  it('returns the found place with the numeric id converted to a string', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ results: [londonResult] }));

    await expect(geocodeCity('London', signal())).resolves.toEqual({
      id: '2643743',
      name: 'London',
      latitude: 51.50853,
      longitude: -0.12574,
    });
  });

  it.each([
    ['there are no results at all (Open-Meteo omits the field)', { generationtime_ms: 0.5 }],
    ['the results list is empty', { results: [] }],
  ])('returns null when %s', async (_case, body) => {
    fetchMock.mockResolvedValue(jsonResponse(body));

    await expect(geocodeCity('Nowhere', signal())).resolves.toBeNull();
  });
});

describe('geocodeCity: errors', () => {
  it.each<[string, unknown]>([
    ['a non-object body', ['London']],
    ['results that only look like a list', { results: { 0: londonResult, length: 1 } }],
    ['a result that is not an object', { results: [null] }],
    ['a string id', { results: [{ ...londonResult, id: '2643743' }] }],
    ['a missing name', { results: [{ ...londonResult, name: undefined }] }],
    ['a missing latitude', { results: [{ ...londonResult, latitude: undefined }] }],
    ['a string longitude', { results: [{ ...londonResult, longitude: '-0.12574' }] }],
  ])('rejects with the service error for %s', async (_case, body) => {
    fetchMock.mockResolvedValue(jsonResponse(body));

    await expect(geocodeCity('London', signal())).rejects.toThrow(
      new UserFacingError(SERVICE_ERROR),
    );
  });

  it('rejects with the network error when there is no response', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(geocodeCity('London', signal())).rejects.toThrow(
      new UserFacingError(NETWORK_ERROR),
    );
  });
});

describe('fetchCurrentWeather: request and result', () => {
  it('asks the forecast API for the current weather at the point and passes the signal', async () => {
    fetchMock.mockResolvedValue(jsonResponse(currentWeather));
    const abortSignal = signal();

    await fetchCurrentWeather(51.50853, -0.12574, 'metric', abortSignal);

    const url = requestedUrl();
    expect(url.origin + url.pathname).toBe('https://api.open-meteo.com/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe('51.50853');
    expect(url.searchParams.get('longitude')).toBe('-0.12574');
    expect(url.searchParams.get('current')).toBe('temperature_2m,weather_code');
    expect(fetchMock.mock.calls[0][1]).toEqual({ signal: abortSignal });
  });

  it.each([
    ['metric', 'celsius'],
    ['imperial', 'fahrenheit'],
  ] as const)('requests %s units as temperature_unit=%s', async (units, temperatureUnit) => {
    fetchMock.mockResolvedValue(jsonResponse(currentWeather));

    await fetchCurrentWeather(51.50853, -0.12574, units, signal());

    expect(requestedUrl().searchParams.get('temperature_unit')).toBe(temperatureUnit);
  });

  it('returns the temperature as received, the weather code and the time of the response', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    fetchMock.mockResolvedValue(jsonResponse(currentWeather));

    await expect(fetchCurrentWeather(51.50853, -0.12574, 'imperial', signal())).resolves.toEqual({
      temp: 70.2,
      code: 3,
      fetchedAt: NOW,
    });
  });
});

describe('fetchCurrentWeather: errors', () => {
  it.each<[string, unknown]>([
    ['a non-object body', [70.2]],
    ['a missing current block', {}],
    ['a missing temperature', { current: { weather_code: 3 } }],
    ['a string weather code', { current: { temperature_2m: 70.2, weather_code: '3' } }],
  ])('rejects with the service error for %s', async (_case, body) => {
    fetchMock.mockResolvedValue(jsonResponse(body));

    await expect(fetchCurrentWeather(51.50853, -0.12574, 'metric', signal())).rejects.toThrow(
      new UserFacingError(SERVICE_ERROR),
    );
  });
});

describe('request errors (shared by both requests)', () => {
  it('rejects with the service error for an HTTP error status', async () => {
    fetchMock.mockResolvedValue(jsonResponse(currentWeather, 500));

    await expect(fetchCurrentWeather(1, 1, 'metric', signal())).rejects.toThrow(
      new UserFacingError(SERVICE_ERROR),
    );
  });

  it('rejects with the network error when there is no response, keeping the cause', async () => {
    const offline = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValue(offline);

    await expect(fetchCurrentWeather(1, 1, 'metric', signal())).rejects.toMatchObject({
      name: 'UserFacingError',
      message: NETWORK_ERROR,
      cause: offline,
    });
  });

  it('rejects with the service error for invalid JSON', async () => {
    fetchMock.mockResolvedValue(new Response('{broken'));

    await expect(fetchCurrentWeather(1, 1, 'metric', signal())).rejects.toThrow(
      new UserFacingError(SERVICE_ERROR),
    );
  });

  it('rejects with the network error when the connection drops while reading the body', async () => {
    fetchMock.mockResolvedValue(responseWithFailingBody(new TypeError('network error')));

    await expect(fetchCurrentWeather(1, 1, 'metric', signal())).rejects.toThrow(
      new UserFacingError(NETWORK_ERROR),
    );
  });
});

describe('cancellation: rejects with signal.reason, never with an error message', () => {
  it('rejects with the abort reason, not the network error, when fetch failed after the cancellation', async () => {
    const controller = new AbortController();
    controller.abort();
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(fetchCurrentWeather(1, 1, 'metric', controller.signal)).rejects.toBe(
      controller.signal.reason,
    );
  });

  it('rejects with a custom abort reason as is (the signal decides, not the error name)', async () => {
    const controller = new AbortController();
    const reason = new Error('Location removed');
    controller.abort(reason);
    fetchMock.mockRejectedValue(reason);

    await expect(fetchCurrentWeather(1, 1, 'metric', controller.signal)).rejects.toBe(reason);
  });

  it('rejects with the abort reason when cancelled while reading the body', async () => {
    const controller = new AbortController();
    const response = jsonResponse(currentWeather);
    vi.spyOn(response, 'json').mockImplementation(() => {
      controller.abort();
      return Promise.reject(controller.signal.reason);
    });
    fetchMock.mockResolvedValue(response);

    const error = await fetchCurrentWeather(1, 1, 'metric', controller.signal).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBe(controller.signal.reason);
  });
});

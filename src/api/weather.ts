import { FORECAST_URL, GEOCODING_URL, TEMPERATURE_UNIT } from '../constants/api';
import { NETWORK_ERROR, SERVICE_ERROR } from '../constants/messages';
import type { GeoLocation, Units, Weather } from '../types/weather';
import { UserFacingError } from '../utils/errors';
import { isFiniteNumber, isRecord } from '../utils/guards';

export async function geocodeCity(name: string, signal: AbortSignal): Promise<GeoLocation | null> {
  const data = await fetchJson(buildUrl(GEOCODING_URL, { name, count: '1' }), signal);
  if (!isRecord(data)) {
    invalidResponse();
  }

  const { results } = data;
  if (results === undefined) {
    return null;
  }
  if (!Array.isArray(results)) {
    invalidResponse();
  }
  if (results.length === 0) {
    return null;
  }
  return toGeoLocation(results[0]);
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<Weather> {
  const url = buildUrl(FORECAST_URL, {
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: TEMPERATURE_UNIT[units],
  });
  const data = await fetchJson(url, signal);

  const current = isRecord(data) ? data.current : undefined;
  if (
    !isRecord(current) ||
    !isFiniteNumber(current.temperature_2m) ||
    !isFiniteNumber(current.weather_code)
  ) {
    invalidResponse();
  }
  return { temp: current.temperature_2m, code: current.weather_code, fetchedAt: Date.now() };
}

function buildUrl(base: string, params: Record<string, string>): string {
  const url = new URL(base);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

async function fetchJson(url: string, signal: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    signal.throwIfAborted();
    throw new UserFacingError(NETWORK_ERROR, { cause: error });
  }

  if (!response.ok) {
    throw new UserFacingError(SERVICE_ERROR);
  }

  try {
    const data: unknown = await response.json();
    return data;
  } catch (error) {
    signal.throwIfAborted();
    throw new UserFacingError(error instanceof SyntaxError ? SERVICE_ERROR : NETWORK_ERROR, {
      cause: error,
    });
  }
}

function invalidResponse(): never {
  throw new UserFacingError(SERVICE_ERROR);
}

function toGeoLocation(value: unknown): GeoLocation {
  if (
    !isRecord(value) ||
    !isFiniteNumber(value.id) ||
    typeof value.name !== 'string' ||
    !isFiniteNumber(value.latitude) ||
    !isFiniteNumber(value.longitude)
  ) {
    invalidResponse();
  }
  return {
    id: String(value.id),
    name: value.name,
    latitude: value.latitude,
    longitude: value.longitude,
  };
}

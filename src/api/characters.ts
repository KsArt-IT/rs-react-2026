import { API_URL } from '../constants/api';
import type { Character, CharacterProfile, CharactersResponse } from '../types/character';
import { ApiError } from './ApiError';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function hasName(value: unknown): value is { name: string } {
  return isRecord(value) && typeof value.name === 'string';
}

function isCharacter(value: unknown): value is Character {
  return (
    isRecord(value) &&
    typeof value.id === 'number' &&
    typeof value.name === 'string' &&
    typeof value.status === 'string' &&
    typeof value.species === 'string' &&
    typeof value.image === 'string'
  );
}

function isCharactersResponse(value: unknown): value is CharactersResponse {
  return (
    isRecord(value) &&
    isRecord(value.info) &&
    typeof value.info.count === 'number' &&
    typeof value.info.pages === 'number' &&
    Array.isArray(value.results) &&
    value.results.every(isCharacter)
  );
}

function isCharacterProfile(value: unknown): value is CharacterProfile {
  return (
    isCharacter(value) &&
    isRecord(value) &&
    typeof value.gender === 'string' &&
    hasName(value.origin) &&
    hasName(value.location)
  );
}

async function requestJson<T>(
  url: string,
  signal: AbortSignal,
  isBody: (value: unknown) => value is T,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw new ApiError('network', { cause: error });
  }

  if (!response.ok) {
    throw new ApiError(response.status === 404 ? 'not-found' : 'server');
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (signal.aborted) {
      throw error;
    }
    throw new ApiError(error instanceof SyntaxError ? 'invalid-response' : 'network', {
      cause: error,
    });
  }
  signal.throwIfAborted();

  if (!isBody(body)) {
    throw new ApiError('invalid-response');
  }
  return body;
}

export function fetchCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }
  return requestJson(`${API_URL}/character?${params.toString()}`, signal, isCharactersResponse);
}

export function fetchCharacter(id: number, signal: AbortSignal): Promise<CharacterProfile> {
  return requestJson(`${API_URL}/character/${id}`, signal, isCharacterProfile);
}

import { API_URL } from '../constants/api';
import type { Character, CharactersResponse } from '../types/character';
import { ApiError } from './ApiError';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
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

export async function fetchCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharactersResponse> {
  const params = new URLSearchParams({ page: String(page) });
  if (search) {
    params.set('name', search);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}/character?${params.toString()}`, { signal });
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

  if (!isCharactersResponse(body)) {
    throw new ApiError('invalid-response');
  }
  return body;
}

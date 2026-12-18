import type { ApiErrorKind } from './api';

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  image: string;
}

export interface CharactersInfo {
  count: number;
  pages: number;
}

export interface CharactersResponse {
  info: CharactersInfo;
  results: Character[];
}

export type CharactersState =
  | { status: 'loading' }
  | { status: 'success'; data: CharactersResponse }
  | { status: 'error'; error: ApiErrorKind };

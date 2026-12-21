import type { RequestState } from './request';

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

export type CharactersState = RequestState<CharactersResponse>;

export interface CharacterProfile extends Character {
  gender: string;
  origin: { name: string };
  location: { name: string };
}

export type CharacterState = RequestState<CharacterProfile>;

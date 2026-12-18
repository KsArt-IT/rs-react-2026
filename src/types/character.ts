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

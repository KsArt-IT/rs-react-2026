import { fetchCharacter } from '../api/characters';
import { useRequest } from './useRequest';

export function useCharacter(id: number) {
  return useRequest(String(id), (signal) => fetchCharacter(id, signal));
}

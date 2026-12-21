import { fetchCharacters } from '../api/characters';
import { requestKey } from '../utils/requestKey';
import { useRequest } from './useRequest';

export function useCharacters(page: number, search: string) {
  return useRequest(requestKey(page, search), (signal) => fetchCharacters(page, search, signal));
}

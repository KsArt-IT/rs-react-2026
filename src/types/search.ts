import type { NewSavedLocation, Units } from './weather';

export interface SearchParams {
  query: string;
  units: Units;
  requestId: number;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'success'; data: NewSavedLocation }
  | { status: 'notFound'; query: string }
  | { status: 'error'; error: string };

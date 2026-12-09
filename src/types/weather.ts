export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface Weather {
  temp: number;
  code: number;
  fetchedAt: number;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: Weather;
  status: Status;
  error?: string;
}

export type SavedLocationsState = readonly SavedLocation[];

export type SavedLocationsAction =
  | { type: 'add'; location: NewSavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refetchStart'; id: string }
  | { type: 'refetchSuccess'; id: string; units: Units; weather: Weather }
  | { type: 'refetchFailure'; id: string; error: string };

export type NewSavedLocation = Pick<
  SavedLocation,
  'id' | 'name' | 'latitude' | 'longitude' | 'units'
> & {
  weather: Weather;
};

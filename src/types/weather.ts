export const UNITS = ['metric', 'imperial'] as const;
export type Units = (typeof UNITS)[number];

export const STATUSES = ['idle', 'loading', 'success', 'error'] as const;
export type Status = (typeof STATUSES)[number];

export interface Weather {
  temp: number;
  code: number;
  fetchedAt: number;
}

export interface GeoLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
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

export interface SavedLocationsActions {
  add: (location: NewSavedLocation) => void;
  remove: (id: string) => void;
  startRefetch: (id: string) => void;
  completeRefetch: (id: string, units: Units, weather: Weather) => void;
  failRefetch: (id: string, error: string) => void;
}

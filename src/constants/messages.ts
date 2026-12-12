export const NETWORK_ERROR = 'No connection. Check your internet connection and try again.';
export const SERVICE_ERROR = 'The weather service is unavailable. Please try again later.';
export const UNKNOWN_ERROR = 'Something went wrong. Please try again.';
export const SEARCH_SECTION_ERROR = "Couldn't show the search result. Please try again.";
export const SAVED_SECTION_ERROR = "Couldn't show saved cities. Please try again.";

export const NO_SAVED_CITIES = 'No saved cities yet. Search for a city and save it.';
export const REFRESHING = 'Refreshing…';
export const NO_WEATHER_YET = 'No weather yet. Use the refresh button to load it.';

export function searchingMessage(query: string): string {
  return `Searching for “${query}”…`;
}

export function cityNotFoundMessage(query: string): string {
  return `No city found for “${query}”. Check the spelling and try again.`;
}

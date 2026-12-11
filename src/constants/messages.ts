export const NETWORK_ERROR = 'No connection. Check your internet connection and try again.';
export const SERVICE_ERROR = 'The weather service is unavailable. Please try again later.';
export const UNKNOWN_ERROR = 'Something went wrong. Please try again.';
export const SEARCH_SECTION_ERROR = "Couldn't show the search result. Please try again.";

export function searchingMessage(query: string): string {
  return `Searching for “${query}”…`;
}

export function cityNotFoundMessage(query: string): string {
  return `No city found for “${query}”. Check the spelling and try again.`;
}

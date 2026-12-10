import type { Units } from '../types/weather';

export const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export const TEMPERATURE_UNIT: Readonly<Record<Units, string>> = {
  metric: 'celsius',
  imperial: 'fahrenheit',
};

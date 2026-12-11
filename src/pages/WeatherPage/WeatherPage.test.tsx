import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchCurrentWeather, geocodeCity } from '../../api/weather';
import { NETWORK_ERROR } from '../../constants/messages';
import { SAVED_LOCATIONS_KEY } from '../../constants/storageKeys';
import type { Deferred } from '../../test/deferred';
import { deferred } from '../../test/deferred';
import type { GeoLocation, Weather } from '../../types/weather';
import { UserFacingError } from '../../utils/errors';
import { WeatherPage } from './WeatherPage';

vi.mock('../../api/weather', () => ({ geocodeCity: vi.fn(), fetchCurrentWeather: vi.fn() }));
const geocodeMock = vi.mocked(geocodeCity);
const forecastMock = vi.mocked(fetchCurrentWeather);

const paris: GeoLocation = { id: '2988507', name: 'Paris', latitude: 48.85, longitude: 2.35 };
const parisWeather: Weather = { temp: 64, code: 2, fetchedAt: 1_700_000_000_000 };

let geocodeRequest: Deferred<GeoLocation | null>;
let forecastRequest: Deferred<Weather>;

async function settle<T>(request: Deferred<T>, value: T): Promise<void> {
  await act(async () => {
    request.resolve(value);
    await request.promise;
  });
}

async function fail<T>(request: Deferred<T>, error: unknown): Promise<void> {
  await act(async () => {
    request.reject(error);
    await request.promise.catch(() => {});
  });
}

function renderPage() {
  render(<WeatherPage />);
  return {
    user: userEvent.setup(),
    cityInput: screen.getByRole('textbox', { name: 'City' }),
    searchButton: screen.getByRole('button', { name: 'Search' }),
  };
}

async function searchFor(city: string, unitsLabel = 'Imperial (°F)') {
  const page = renderPage();
  await page.user.selectOptions(screen.getByRole('combobox', { name: 'Units' }), unitsLabel);
  await page.user.type(page.cityInput, `${city}{Enter}`);
  return page;
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  geocodeRequest = deferred<GeoLocation | null>();
  forecastRequest = deferred<Weather>();
  geocodeMock.mockReturnValue(geocodeRequest.promise);
  forecastMock.mockReturnValue(forecastRequest.promise);
});

describe('WeatherPage: search', () => {
  it('sends nothing on mount', () => {
    renderPage();

    expect(geocodeMock).not.toHaveBeenCalled();
  });

  it('shows the progress with Search disabled, then the weather of the found city in the chosen units', async () => {
    const { searchButton } = await searchFor('Paris');

    expect(screen.getByRole('status')).toHaveTextContent('Searching for “Paris”…');
    expect(searchButton).toBeDisabled();

    await settle(geocodeRequest, paris);
    await settle(forecastRequest, parisWeather);

    expect(screen.getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');
    expect(searchButton).toBeEnabled();
  });

  it('sends a new request when the same city is searched again', async () => {
    const { user, cityInput } = await searchFor('Paris');
    await settle(geocodeRequest, null);

    await user.type(cityInput, '{Enter}');

    expect(geocodeMock).toHaveBeenCalledTimes(2);
  });
});

describe('WeatherPage: errors', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a network failure as an alert, keeps the console clean and lets the user retry', async () => {
    const consoleError = vi.spyOn(console, 'error');
    const { searchButton } = await searchFor('Paris');

    await fail(geocodeRequest, new UserFacingError(NETWORK_ERROR));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'No connection. Check your internet connection and try again.',
    );
    expect(searchButton).toBeEnabled();
    expect(consoleError).not.toHaveBeenCalled();
  });
});

describe('WeatherPage: save', () => {
  it('saves the found city with its units and weather', async () => {
    const { user } = await searchFor('Paris');
    await settle(geocodeRequest, paris);
    await settle(forecastRequest, parisWeather);

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(JSON.parse(localStorage.getItem(SAVED_LOCATIONS_KEY) ?? '[]')).toStrictEqual([
      { ...paris, units: 'imperial', weather: parisWeather, status: 'success' },
    ]);
  });
});

import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchCurrentWeather, geocodeCity } from '../../api/weather';
import { NETWORK_ERROR } from '../../constants/messages';
import { SAVED_LOCATIONS_KEY } from '../../constants/storageKeys';
import type { Deferred } from '../../test/deferred';
import { deferred } from '../../test/deferred';
import type { GeoLocation, SavedLocation, Weather } from '../../types/weather';
import { UserFacingError } from '../../utils/errors';
import { WeatherPage } from './WeatherPage';

vi.mock('../../api/weather', () => ({ geocodeCity: vi.fn(), fetchCurrentWeather: vi.fn() }));
const geocodeMock = vi.mocked(geocodeCity);
const forecastMock = vi.mocked(fetchCurrentWeather);

const paris: GeoLocation = { id: '2988507', name: 'Paris', latitude: 48.85341, longitude: 2.3488 };
const parisWeather: Weather = { temp: 64, code: 2, fetchedAt: 1_700_000_000_000 };

let geocodeRequest: Deferred<GeoLocation | null>;
let forecastRequest: Deferred<Weather>;

async function settle<T>(request: Deferred<T>, value: T): Promise<void> {
  await act(async () => {
    request.resolve(value);
    await request.promise;
  });
}

function savedSection() {
  return within(screen.getByRole('region', { name: 'Saved cities' }));
}

function storeParis(extra: Partial<SavedLocation> = {}, before: SavedLocation[] = []) {
  const stored: SavedLocation = {
    ...paris,
    units: 'imperial',
    weather: parisWeather,
    status: 'success',
    ...extra,
  };
  localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([...before, stored]));
}

const berlin: SavedLocation = {
  id: '2950159',
  name: 'Berlin',
  latitude: 52.52,
  longitude: 13.41,
  units: 'metric',
  weather: { temp: 12, code: 3, fetchedAt: 1_700_000_000_000 },
  status: 'success',
};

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
  it('adds the found city with its weather in the searched units to the saved list', async () => {
    const { user } = await searchFor('Paris');
    await settle(geocodeRequest, paris);
    await settle(forecastRequest, parisWeather);

    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(savedSection().getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');
  });
});

describe('WeatherPage: saved cities', () => {
  it('shows the cities saved earlier without a request on mount, even for one left loading', () => {
    storeParis({ status: 'loading' });
    renderPage();

    expect(savedSection().getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');
    expect(forecastMock).not.toHaveBeenCalled();
  });

  it('refreshes a city: one request, old weather while loading, then the new weather', async () => {
    storeParis();
    const { user } = renderPage();
    const refreshButton = savedSection().getByRole('button', { name: 'Refresh Paris' });

    await user.click(refreshButton);
    await user.click(refreshButton);

    expect(forecastMock).toHaveBeenCalledOnce();
    expect(savedSection().getByRole('status')).toHaveTextContent('Refreshing…');
    expect(savedSection().getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');

    await settle(forecastRequest, { temp: 66, code: 1, fetchedAt: 1_700_000_600_000 });

    expect(savedSection().getByRole('article', { name: 'Paris' })).toHaveTextContent('66°F');
    expect(refreshButton).toBeEnabled();
  });

  it('keeps the old weather and shows the error when a refresh fails', async () => {
    storeParis();
    const { user } = renderPage();
    await user.click(savedSection().getByRole('button', { name: 'Refresh Paris' }));

    await fail(forecastRequest, new UserFacingError(NETWORK_ERROR));

    expect(savedSection().getByRole('alert')).toHaveTextContent(NETWORK_ERROR);
    expect(savedSection().getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');
  });
});

describe('WeatherPage: removing a saved city', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the running refresh of a city when another city above it is removed', async () => {
    storeParis({}, [berlin]);
    const { user } = renderPage();
    await user.click(savedSection().getByRole('button', { name: 'Refresh Paris' }));

    await user.click(savedSection().getByRole('button', { name: 'Remove Berlin' }));

    expect(forecastMock).toHaveBeenCalledOnce();
    expect(forecastMock.mock.calls[0][3].aborted).toBe(false);
    expect(savedSection().getByRole('status')).toHaveTextContent('Refreshing…');
  });

  it('aborts the refresh of a city removed while loading; its late answer changes nothing and logs nothing', async () => {
    const consoleError = vi.spyOn(console, 'error');
    storeParis();
    const { user } = renderPage();
    await user.click(savedSection().getByRole('button', { name: 'Refresh Paris' }));

    await user.click(savedSection().getByRole('button', { name: 'Remove Paris' }));
    await settle(forecastRequest, { temp: 66, code: 1, fetchedAt: 1_700_000_600_000 });

    expect(forecastMock.mock.calls[0][3].aborted).toBe(true);
    expect(savedSection().queryByRole('article')).not.toBeInTheDocument();
    expect(consoleError).not.toHaveBeenCalled();
  });
});

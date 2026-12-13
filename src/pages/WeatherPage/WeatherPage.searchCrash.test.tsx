import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { geocodeCity } from '../../api/weather';
import { SEARCH_SECTION_ERROR } from '../../constants/messages';
import { SAVED_LOCATIONS_KEY } from '../../constants/storageKeys';
import { WeatherPage } from './WeatherPage';

vi.mock('../../components/SearchResult/SearchResult', () => ({
  SearchResult: () => {
    throw new Error('SearchResult failed');
  },
}));
vi.mock('../../api/weather', () => ({ geocodeCity: vi.fn(), fetchCurrentWeather: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  vi.mocked(geocodeCity).mockReturnValue(new Promise(() => {}));
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('WeatherPage: a crash in the search result section', () => {
  it('shows the section fallback and keeps the search field and the saved list working', async () => {
    localStorage.setItem(
      SAVED_LOCATIONS_KEY,
      JSON.stringify([
        {
          id: '2988507',
          name: 'Paris',
          latitude: 48.85341,
          longitude: 2.3488,
          units: 'metric',
          weather: { temp: 18, code: 2, fetchedAt: 1_700_000_000_000 },
          status: 'success',
        },
      ]),
    );
    const user = userEvent.setup();
    render(<WeatherPage />);

    expect(screen.getByRole('alert')).toHaveTextContent(SEARCH_SECTION_ERROR);
    const savedSection = within(screen.getByRole('region', { name: 'Saved cities' }));
    expect(savedSection.getByRole('article', { name: 'Paris' })).toHaveTextContent('18°C');

    const cityInput = screen.getByRole('searchbox', { name: 'City' });
    await user.type(cityInput, 'Berlin{Enter}');

    expect(cityInput).toHaveValue('Berlin');
    expect(geocodeCity).toHaveBeenCalledWith('Berlin', expect.any(AbortSignal));
  });
});

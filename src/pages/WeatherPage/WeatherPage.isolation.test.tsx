import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { geocodeCity } from '../../api/weather';
import { SEARCH_SECTION_ERROR } from '../../constants/messages';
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
  it('shows the section fallback and keeps the rest of the page working', async () => {
    const user = userEvent.setup();
    render(<WeatherPage />);

    expect(screen.getByRole('alert')).toHaveTextContent(SEARCH_SECTION_ERROR);

    const cityInput = screen.getByRole('textbox', { name: 'City' });
    await user.type(cityInput, 'Paris{Enter}');

    expect(cityInput).toHaveValue('Paris');
    expect(geocodeCity).toHaveBeenCalledWith('Paris', expect.any(AbortSignal));
  });
});

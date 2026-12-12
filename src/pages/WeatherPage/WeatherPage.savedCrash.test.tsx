import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchCurrentWeather, geocodeCity } from '../../api/weather';
import { SAVED_SECTION_ERROR } from '../../constants/messages';
import { WeatherPage } from './WeatherPage';

vi.mock('../../components/SavedLocations/SavedLocations', () => ({
  SavedLocations: () => {
    throw new Error('SavedLocations failed');
  },
}));
vi.mock('../../api/weather', () => ({ geocodeCity: vi.fn(), fetchCurrentWeather: vi.fn() }));

beforeEach(() => {
  localStorage.clear();
  vi.mocked(geocodeCity).mockResolvedValue({
    id: '2950159',
    name: 'Berlin',
    latitude: 52.52,
    longitude: 13.41,
  });
  vi.mocked(fetchCurrentWeather).mockResolvedValue({ temp: 12, code: 3, fetchedAt: 0 });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('WeatherPage: a crash in the saved cities section', () => {
  it('shows the section fallback and keeps the search working', async () => {
    const user = userEvent.setup();
    render(<WeatherPage />);

    expect(screen.getByRole('alert')).toHaveTextContent(SAVED_SECTION_ERROR);

    await user.type(screen.getByRole('searchbox', { name: 'City' }), 'Berlin{Enter}');

    expect(await screen.findByRole('article', { name: 'Berlin' })).toHaveTextContent('12°C');
  });
});

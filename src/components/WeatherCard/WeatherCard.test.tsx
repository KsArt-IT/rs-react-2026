import { render, screen } from '@testing-library/react';
import type { Weather } from '../../types/weather';
import { WeatherCard } from './WeatherCard';

const FETCHED_AT = new Date(2026, 11, 10, 14, 32).getTime();
const weather: Weather = { temp: 70.2, code: 3, fetchedAt: FETCHED_AT };

describe('WeatherCard', () => {
  it('shows the city, the temperature in its units and the conditions', () => {
    render(<WeatherCard name="Paris" units="imperial" weather={weather} />);

    const card = screen.getByRole('article', { name: 'Paris' });
    expect(card).toHaveTextContent('Paris');
    expect(card).toHaveTextContent('70°F');
    expect(card).toHaveTextContent('Overcast');
  });

  it('shows when the weather was fetched: date and 24-hour local time', () => {
    render(<WeatherCard name="Paris" units="metric" weather={weather} />);

    expect(screen.getByRole('article', { name: 'Paris' })).toHaveTextContent('10 Dec, 14:32');
  });
});

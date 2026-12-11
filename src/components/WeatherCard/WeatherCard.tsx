import type { Units, Weather } from '../../types/weather';
import { formatTemperature } from '../../utils/formatTemperature';
import { describeWeather } from '../../utils/weatherCode';

const TIME_LOCALE = 'en-GB';

interface WeatherCardProps {
  name: string;
  units: Units;
  weather: Weather;
}

export function WeatherCard({ name, units, weather }: WeatherCardProps) {
  const fetchedAt = new Date(weather.fetchedAt);

  return (
    <article aria-label={name}>
      <h3>{name}</h3>
      <p>{formatTemperature(weather.temp, units)}</p>
      <p>{describeWeather(weather.code)}</p>
      <p>
        Updated{' '}
        <time dateTime={fetchedAt.toISOString()}>
          {fetchedAt.toLocaleTimeString(TIME_LOCALE, { hour: '2-digit', minute: '2-digit' })}
        </time>
      </p>
    </article>
  );
}

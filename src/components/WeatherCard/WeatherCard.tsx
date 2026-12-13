import type { Units, Weather } from '../../types/weather';
import { formatTemperature } from '../../utils/formatTemperature';
import { describeWeather } from '../../utils/weatherCode';
import styles from './WeatherCard.module.css';

const UPDATED_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

interface WeatherCardProps {
  name: string;
  units: Units;
  weather: Weather;
}

export function WeatherCard({ name, units, weather }: WeatherCardProps) {
  const fetchedAt = new Date(weather.fetchedAt);

  return (
    <article aria-label={name} className={styles.card}>
      <h3 className={styles.name}>{name}</h3>
      <p className={styles.temperature}>{formatTemperature(weather.temp, units)}</p>
      <p className={styles.conditions}>{describeWeather(weather.code)}</p>
      <p className={styles.updated}>
        <time dateTime={fetchedAt.toISOString()}>{UPDATED_FORMAT.format(fetchedAt)}</time>
      </p>
    </article>
  );
}

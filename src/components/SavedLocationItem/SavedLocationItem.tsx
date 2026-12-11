import { NO_WEATHER_YET, REFRESHING } from '../../constants/messages';
import { useLocationRefetch } from '../../hooks/useLocationRefetch';
import type { SavedLocation, SavedLocationsActions } from '../../types/weather';
import { Button } from '../Button/Button';
import { WeatherCard } from '../WeatherCard/WeatherCard';

interface SavedLocationItemProps {
  item: SavedLocation;
  actions: SavedLocationsActions;
}

export function SavedLocationItem({ item, actions }: SavedLocationItemProps) {
  useLocationRefetch(item, actions);
  const { id, name, units, weather, status, error } = item;

  return (
    <>
      {weather === undefined ? (
        <article aria-label={name}>
          <h3>{name}</h3>
          <p>{NO_WEATHER_YET}</p>
        </article>
      ) : (
        <WeatherCard name={name} units={units} weather={weather} />
      )}
      <output>{status === 'loading' ? REFRESHING : ''}</output>
      {status === 'error' && <p role="alert">{error}</p>}
      <Button
        aria-label={`Refresh ${name}`}
        disabled={status === 'loading'}
        onClick={() => actions.startRefetch(id)}
      >
        Refresh
      </Button>
      <Button aria-label={`Remove ${name}`} onClick={() => actions.remove(id)}>
        Remove
      </Button>
    </>
  );
}

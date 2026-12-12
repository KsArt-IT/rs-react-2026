import { NO_WEATHER_YET, REFRESHING } from '../../constants/messages';
import { useLocationRefetch } from '../../hooks/useLocationRefetch';
import type { SavedLocation, SavedLocationsActions } from '../../types/weather';
import { classNames } from '../../utils/classNames';
import { Button } from '../Button/Button';
import { RefreshIcon } from '../RefreshIcon/RefreshIcon';
import { TrashIcon } from '../TrashIcon/TrashIcon';
import { WeatherCard } from '../WeatherCard/WeatherCard';
import styles from './SavedLocationItem.module.css';

interface SavedLocationItemProps {
  item: SavedLocation;
  actions: SavedLocationsActions;
}

interface ItemActionsProps {
  name: string;
  isRefreshing: boolean;
  onRemove: () => void;
  onRefresh: () => void;
}

function ItemActions({ name, isRefreshing, onRemove, onRefresh }: ItemActionsProps) {
  return (
    <div className={styles.actions}>
      <Button
        variant="danger"
        iconOnly
        aria-label={`Remove ${name}`}
        title="Remove"
        onClick={onRemove}
      >
        <TrashIcon />
      </Button>
      <Button
        iconOnly
        aria-label={`Refresh ${name}`}
        title="Refresh"
        disabled={isRefreshing}
        onClick={onRefresh}
      >
        <span className={classNames(styles.icon, isRefreshing && styles.spinning)}>
          <RefreshIcon />
        </span>
      </Button>
    </div>
  );
}

export function SavedLocationItem({ item, actions }: SavedLocationItemProps) {
  useLocationRefetch(item, actions);
  const { id, name, units, weather, status, error } = item;

  return (
    <div className={styles.item}>
      <div className={classNames(styles.card, status === 'loading' && styles.stale)}>
        {weather === undefined ? (
          <article aria-label={name} className={styles.placeholder}>
            <h3 className={styles.placeholderName}>{name}</h3>
            <p className={styles.hint}>{NO_WEATHER_YET}</p>
          </article>
        ) : (
          <WeatherCard name={name} units={units} weather={weather} />
        )}
      </div>
      <output className={styles.status}>{status === 'loading' ? REFRESHING : ''}</output>
      {status === 'error' && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}
      <ItemActions
        name={name}
        isRefreshing={status === 'loading'}
        onRemove={() => actions.remove(id)}
        onRefresh={() => actions.startRefetch(id)}
      />
    </div>
  );
}

import { NO_SAVED_CITIES } from '../../constants/messages';
import type { SavedLocationsActions, SavedLocationsState } from '../../types/weather';
import { SavedLocationItem } from '../SavedLocationItem/SavedLocationItem';
import styles from './SavedLocations.module.css';

interface SavedLocationsProps {
  items: SavedLocationsState;
  actions: SavedLocationsActions;
}

export function SavedLocations({ items, actions }: SavedLocationsProps) {
  if (items.length === 0) {
    return <p className={styles.empty}>{NO_SAVED_CITIES}</p>;
  }

  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.id}>
          <SavedLocationItem item={item} actions={actions} />
        </li>
      ))}
    </ul>
  );
}

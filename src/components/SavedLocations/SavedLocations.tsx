import { NO_SAVED_CITIES } from '../../constants/messages';
import type { SavedLocationsActions, SavedLocationsState } from '../../types/weather';
import { SavedLocationItem } from '../SavedLocationItem/SavedLocationItem';

interface SavedLocationsProps {
  items: SavedLocationsState;
  actions: SavedLocationsActions;
}

export function SavedLocations({ items, actions }: SavedLocationsProps) {
  if (items.length === 0) {
    return <p>{NO_SAVED_CITIES}</p>;
  }

  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <SavedLocationItem item={item} actions={actions} />
        </li>
      ))}
    </ul>
  );
}

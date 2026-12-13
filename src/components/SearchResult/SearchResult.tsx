import { cityNotFoundMessage, searchingMessage } from '../../constants/messages';
import type { SearchState } from '../../types/search';
import type { NewSavedLocation } from '../../types/weather';
import { assertNever } from '../../utils/assertNever';
import { Button } from '../Button/Button';
import { WeatherCard } from '../WeatherCard/WeatherCard';
import styles from './SearchResult.module.css';

interface SearchResultProps {
  state: SearchState;
  isSaved: boolean;
  onSave: (location: NewSavedLocation) => void;
}

function statusText(state: SearchState): string {
  if (state.status === 'loading') {
    return searchingMessage(state.query);
  }
  if (state.status === 'notFound') {
    return cityNotFoundMessage(state.query);
  }
  return '';
}

function ResultBody({ state, isSaved, onSave }: SearchResultProps) {
  switch (state.status) {
    case 'idle':
    case 'loading':
    case 'notFound':
      return null;
    case 'error':
      return (
        <p role="alert" className={styles.error}>
          {state.error}
        </p>
      );
    case 'success':
      return (
        <div className={styles.found}>
          <WeatherCard
            name={state.data.name}
            units={state.data.units}
            weather={state.data.weather}
          />
          {isSaved ? (
            <Button variant="primary" aria-disabled="true">
              <span aria-hidden="true">✓&nbsp;</span>Saved
            </Button>
          ) : (
            <Button variant="primary" onClick={() => onSave(state.data)}>
              Save
            </Button>
          )}
        </div>
      );
    default:
      return assertNever(state);
  }
}

export function SearchResult({ state, isSaved, onSave }: SearchResultProps) {
  return (
    <div className={styles.result}>
      <output className={styles.status}>{statusText(state)}</output>
      <ResultBody state={state} isSaved={isSaved} onSave={onSave} />
    </div>
  );
}

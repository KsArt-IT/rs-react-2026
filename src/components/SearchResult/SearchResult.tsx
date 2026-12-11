import { cityNotFoundMessage, searchingMessage } from '../../constants/messages';
import type { SearchState } from '../../types/search';
import type { NewSavedLocation } from '../../types/weather';
import { assertNever } from '../../utils/assertNever';
import { Button } from '../Button/Button';
import { WeatherCard } from '../WeatherCard/WeatherCard';

interface SearchResultProps {
  state: SearchState;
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

function ResultBody({ state, onSave }: SearchResultProps) {
  switch (state.status) {
    case 'idle':
    case 'loading':
    case 'notFound':
      return null;
    case 'error':
      return <p role="alert">{state.error}</p>;
    case 'success':
      return (
        <>
          <WeatherCard
            name={state.data.name}
            units={state.data.units}
            weather={state.data.weather}
          />
          <Button onClick={() => onSave(state.data)}>Save</Button>
        </>
      );
    default:
      return assertNever(state);
  }
}

export function SearchResult({ state, onSave }: SearchResultProps) {
  return (
    <div>
      <output>{statusText(state)}</output>
      <ResultBody state={state} onSave={onSave} />
    </div>
  );
}

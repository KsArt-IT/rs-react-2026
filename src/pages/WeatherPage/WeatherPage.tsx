import { useState } from 'react';
import { CrashButton } from '../../components/CrashButton/CrashButton';
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary';
import { SavedLocations } from '../../components/SavedLocations/SavedLocations';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { SearchResult } from '../../components/SearchResult/SearchResult';
import { SAVED_SECTION_ERROR, SEARCH_SECTION_ERROR } from '../../constants/messages';
import { useSavedLocations } from '../../hooks/useSavedLocations';
import { useWeatherSearch } from '../../hooks/useWeatherSearch';
import type { SearchParams } from '../../types/search';
import type { Units } from '../../types/weather';

const INITIAL_SEARCH: SearchParams = { query: '', units: 'metric', requestId: 0 };

export function WeatherPage() {
  const [searchParams, setSearchParams] = useState<SearchParams>(INITIAL_SEARCH);
  const search = useWeatherSearch(searchParams);
  const { items, actions } = useSavedLocations();

  function handleSearch(query: string, units: Units) {
    setSearchParams((previous) => ({ query, units, requestId: previous.requestId + 1 }));
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>
      <section aria-labelledby="search-heading">
        <h2 id="search-heading">Search</h2>
        <SearchBar onSearch={handleSearch} isSearching={search.status === 'loading'} />
        <ErrorBoundary message={SEARCH_SECTION_ERROR}>
          <SearchResult state={search} onSave={actions.add} />
        </ErrorBoundary>
      </section>
      <section aria-labelledby="saved-heading">
        <h2 id="saved-heading">Saved cities</h2>
        <ErrorBoundary message={SAVED_SECTION_ERROR}>
          <SavedLocations items={items} actions={actions} />
        </ErrorBoundary>
      </section>
      <CrashButton />
    </main>
  );
}

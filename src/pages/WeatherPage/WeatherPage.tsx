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
import styles from './WeatherPage.module.css';

const INITIAL_SEARCH: SearchParams = { query: '', units: 'metric', requestId: 0 };

export function WeatherPage() {
  const [searchParams, setSearchParams] = useState<SearchParams>(INITIAL_SEARCH);
  const search = useWeatherSearch(searchParams);
  const { items, actions } = useSavedLocations();

  function handleSearch(query: string, units: Units) {
    setSearchParams((previous) => ({ query, units, requestId: previous.requestId + 1 }));
  }

  const isSaved =
    search.status === 'success' &&
    items.some((item) => item.id === search.data.id && item.units === search.data.units);

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Weather Dashboard</h1>
        <CrashButton />
      </header>
      <div className={styles.sections}>
        <section aria-labelledby="search-heading" className={styles.section}>
          <h2 id="search-heading" className={styles.sectionTitle}>
            Search
          </h2>
          <SearchBar onSearch={handleSearch} isSearching={search.status === 'loading'} />
          <ErrorBoundary message={SEARCH_SECTION_ERROR}>
            <SearchResult state={search} isSaved={isSaved} onSave={actions.add} />
          </ErrorBoundary>
        </section>
        <section aria-labelledby="saved-heading" className={styles.section}>
          <h2 id="saved-heading" className={styles.sectionTitle}>
            Saved cities
          </h2>
          <ErrorBoundary message={SAVED_SECTION_ERROR}>
            <SavedLocations items={items} actions={actions} />
          </ErrorBoundary>
        </section>
      </div>
    </main>
  );
}

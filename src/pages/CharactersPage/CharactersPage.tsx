import { Outlet } from 'react-router';
import { CharacterList } from '../../components/CharacterList/CharacterList';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { Pagination } from '../../components/Pagination/Pagination';
import { SearchForm } from '../../components/SearchForm/SearchForm';
import { useCharacters } from '../../hooks/useCharacters';
import { usePage } from '../../hooks/usePage';
import { useSearch } from '../../hooks/useSearch';
import type { CharactersState } from '../../types/character';
import { describeError } from '../../utils/describeError';
import styles from './CharactersPage.module.css';

function renderBody(state: CharactersState, page: number, retry: () => void) {
  switch (state.status) {
    case 'loading':
      return <output>Loading…</output>;
    case 'success':
      return (
        <>
          <CharacterList characters={state.data.results} />
          <Pagination page={page} totalPages={state.data.info.pages} />
        </>
      );
    case 'error':
      return <ErrorMessage view={describeError(state.error, page)} retry={retry} />;
    default:
      return state satisfies never;
  }
}

export function CharactersPage() {
  const page = usePage();
  const search = useSearch();
  const { state, retry } = useCharacters(page, search);

  return (
    <div className={styles.layout}>
      <section>
        <h2>Characters</h2>
        <SearchForm search={search} />
        {renderBody(state, page, retry)}
      </section>
      <Outlet />
    </div>
  );
}

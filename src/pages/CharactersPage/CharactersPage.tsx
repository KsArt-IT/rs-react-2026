import { Outlet } from 'react-router';
import { CharacterList } from '../../components/CharacterList/CharacterList';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { Pagination } from '../../components/Pagination/Pagination';
import { useCharacters } from '../../hooks/useCharacters';
import { usePage } from '../../hooks/usePage';

export function CharactersPage() {
  const page = usePage();
  const { state, retry } = useCharacters(page, '');

  return (
    <div>
      <section>
        <h2>Characters</h2>
        {state.status === 'loading' && <output>Loading…</output>}
        {state.status === 'success' && (
          <>
            <CharacterList characters={state.data.results} />
            <Pagination page={page} totalPages={state.data.info.pages} />
          </>
        )}
        {state.status === 'error' && <ErrorMessage kind={state.error} page={page} retry={retry} />}
      </section>
      <Outlet />
    </div>
  );
}

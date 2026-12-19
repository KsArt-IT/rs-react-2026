import { Outlet } from 'react-router';
import { CharacterList } from '../../components/CharacterList/CharacterList';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { Pagination } from '../../components/Pagination/Pagination';
import { useCharacters } from '../../hooks/useCharacters';
import { usePage } from '../../hooks/usePage';
import type { CharactersState } from '../../types/character';
import { describeError } from '../../utils/describeError';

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
  const { state, retry } = useCharacters(page, '');

  return (
    <div>
      <section>
        <h2>Characters</h2>
        {renderBody(state, page, retry)}
      </section>
      <Outlet />
    </div>
  );
}

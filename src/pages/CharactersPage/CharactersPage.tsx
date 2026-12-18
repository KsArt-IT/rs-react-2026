import { Link, Outlet, useLocation } from 'react-router';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { useCharacters } from '../../hooks/useCharacters';
import { usePage } from '../../hooks/usePage';

export function CharactersPage() {
  const page = usePage();
  const { state, retry } = useCharacters(page, '');
  const { search } = useLocation();

  return (
    <div>
      <section>
        <h2>Characters</h2>
        {state.status === 'loading' && <output>Loading…</output>}
        {state.status === 'success' && (
          <ul>
            {state.data.results.map((character) => (
              <li key={character.id}>
                <Link to={{ pathname: String(character.id), search }}>{character.name}</Link>
              </li>
            ))}
          </ul>
        )}
        {state.status === 'error' && <ErrorMessage kind={state.error} page={page} retry={retry} />}
      </section>
      <Outlet />
    </div>
  );
}

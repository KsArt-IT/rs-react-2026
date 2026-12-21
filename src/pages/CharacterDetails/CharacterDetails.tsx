import { Link, useLocation, useParams } from 'react-router';
import { CharacterInfo } from '../../components/CharacterInfo/CharacterInfo';
import { ErrorMessage } from '../../components/ErrorMessage/ErrorMessage';
import { useCharacter } from '../../hooks/useCharacter';
import type { CharacterState } from '../../types/character';
import { describeDetailsError } from '../../utils/describeDetailsError';
import { parseId } from '../../utils/parseId';

function renderBody(state: CharacterState, retry: () => void) {
  switch (state.status) {
    case 'loading':
      return <output>Loading…</output>;
    case 'success':
      return <CharacterInfo character={state.data} />;
    case 'error':
      return <ErrorMessage view={describeDetailsError(state.error)} retry={retry} />;
    default:
      return state satisfies never;
  }
}

const NOT_FOUND: CharacterState = { status: 'error', error: 'not-found' };

function CharacterBody({ id }: { id: number }) {
  const { state, retry } = useCharacter(id);
  return renderBody(state, retry);
}

export function CharacterDetails() {
  const id = parseId(useParams().id);
  const { search } = useLocation();

  return (
    <aside aria-label="Character details">
      <Link to={{ pathname: '/characters', search }}>Close</Link>
      {id === null ? renderBody(NOT_FOUND, () => {}) : <CharacterBody id={id} />}
    </aside>
  );
}

import { useLocation } from 'react-router';
import type { Character } from '../../types/character';
import { CharacterCard } from '../CharacterCard/CharacterCard';

interface CharacterListProps {
  characters: Character[];
}

export function CharacterList({ characters }: CharacterListProps) {
  const { search } = useLocation();

  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <CharacterCard character={character} search={search} />
        </li>
      ))}
    </ul>
  );
}

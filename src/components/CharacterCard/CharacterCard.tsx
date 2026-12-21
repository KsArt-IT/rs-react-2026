import { useId } from 'react';
import { Link } from 'react-router';
import type { Character } from '../../types/character';

interface CharacterCardProps {
  character: Character;
  search: string;
}

export function CharacterCard({ character, search }: CharacterCardProps) {
  const id = useId();
  const nameId = `${id}-name`;
  const infoId = `${id}-info`;

  return (
    <article>
      <Link
        to={{ pathname: String(character.id), search }}
        aria-labelledby={nameId}
        aria-describedby={infoId}
      >
        <img src={character.image} alt="" width={80} height={80} loading="lazy" />
        <h3 id={nameId}>{character.name}</h3>
        <p id={infoId}>
          {character.status} · {character.species}
        </p>
      </Link>
    </article>
  );
}

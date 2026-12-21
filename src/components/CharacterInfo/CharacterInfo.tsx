import type { CharacterProfile } from '../../types/character';

interface CharacterInfoProps {
  character: CharacterProfile;
}

export function CharacterInfo({ character }: CharacterInfoProps) {
  return (
    <article>
      <img src={character.image} alt={character.name} width={200} height={200} />
      <h3>{character.name}</h3>
      <p>Status: {character.status}</p>
      <p>Species: {character.species}</p>
      <p>Gender: {character.gender}</p>
      <p>Origin: {character.origin.name}</p>
      <p>Location: {character.location.name}</p>
    </article>
  );
}

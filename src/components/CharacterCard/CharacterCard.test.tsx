import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import type { Character } from '../../types/character';
import { CharacterCard } from './CharacterCard';

const character: Character = {
  id: 7,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: 'https://example.com/rick.png',
};

function LocationDisplay() {
  const { pathname, search } = useLocation();
  return <p data-testid="location">{pathname + search}</p>;
}

function renderCard(search = '?page=2&search=rick') {
  return render(
    <MemoryRouter initialEntries={['/characters']}>
      <Routes>
        <Route
          path="/characters"
          element={<CharacterCard character={character} search={search} />}
        />
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );
}

describe('CharacterCard', () => {
  it('opens the details with the current query when any part of the card is clicked', async () => {
    renderCard();

    await userEvent.click(screen.getByText('Alive · Human'));

    expect(screen.getByTestId('location')).toHaveTextContent('/characters/7?page=2&search=rick');
  });

  it('names the link by the character and describes it by the status and species', () => {
    renderCard();

    expect(screen.getByRole('link')).toHaveAccessibleName('Rick Sanchez');
    expect(screen.getByRole('link')).toHaveAccessibleDescription('Alive · Human');
  });

  it('shows the picture as a decorative image, so the name is not read twice', () => {
    renderCard();

    expect(screen.getByRole('presentation')).toHaveAttribute('src', character.image);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { useCharacter } from '../../hooks/useCharacter';
import type { CharacterProfile } from '../../types/character';
import type { RequestState } from '../../types/request';
import { CharacterDetails } from './CharacterDetails';

vi.mock('../../hooks/useCharacter');

const useCharacterMock = vi.mocked(useCharacter);
const retry = vi.fn();

const profile: CharacterProfile = {
  id: 7,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  image: '7.png',
  gender: 'Male',
  origin: { name: 'Earth (C-137)' },
  location: { name: 'Citadel of Ricks' },
};

function renderPanel(url: string, state: RequestState<CharacterProfile>) {
  useCharacterMock.mockReturnValue({ state, retry });
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/characters" element={<p>List</p>} />
        <Route path="/characters/:id" element={<CharacterDetails />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  retry.mockReset();
  useCharacterMock.mockReset();
});

describe('CharacterDetails: data', () => {
  it('asks for the character with the id from the address', () => {
    renderPanel('/characters/42', { status: 'loading' });

    expect(useCharacterMock).toHaveBeenCalledWith(42);
  });

  it('says "not found" at once, without asking for a character, when the id is not a number', () => {
    renderPanel('/characters/abc', { status: 'loading' });

    expect(screen.getByRole('alert')).toHaveTextContent('Character not found.');
    expect(useCharacterMock).not.toHaveBeenCalled();
  });

  it('shows a loading indicator while loading', () => {
    renderPanel('/characters/7', { status: 'loading' });

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('shows the character with its fields', () => {
    renderPanel('/characters/7', { status: 'success', data: profile });

    expect(screen.getByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Rick Sanchez' })).toHaveAttribute('src', '7.png');
    expect(screen.getByText('Status: Alive')).toBeInTheDocument();
    expect(screen.getByText('Species: Human')).toBeInTheDocument();
    expect(screen.getByText('Gender: Male')).toBeInTheDocument();
    expect(screen.getByText('Origin: Earth (C-137)')).toBeInTheDocument();
    expect(screen.getByText('Location: Citadel of Ricks')).toBeInTheDocument();
  });
});

describe('CharacterDetails: errors', () => {
  it('says the character was not found, without actions', () => {
    renderPanel('/characters/7', { status: 'error', error: 'not-found' });

    expect(screen.getByRole('alert')).toHaveTextContent('Character not found.');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('offers a retry for a failure and calls retry on click', async () => {
    renderPanel('/characters/7', { status: 'error', error: 'network' });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledTimes(1);
  });
});

describe('CharacterDetails: closing', () => {
  it.each<[string, RequestState<CharacterProfile>]>([
    ['loading', { status: 'loading' }],
    ['success', { status: 'success', data: profile }],
    ['error', { status: 'error', error: 'server' }],
  ])('has a Close link to the list with the same query in the %s state', (_name, state) => {
    renderPanel('/characters/7?page=3&search=rick', state);

    expect(screen.getByRole('link', { name: 'Close' })).toHaveAttribute(
      'href',
      '/characters?page=3&search=rick',
    );
  });

  it('closes the panel when Close is clicked', async () => {
    renderPanel('/characters/7?page=3', { status: 'success', data: profile });

    await userEvent.click(screen.getByRole('link', { name: 'Close' }));

    expect(screen.getByText('List')).toBeInTheDocument();
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});

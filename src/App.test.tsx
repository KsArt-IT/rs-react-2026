import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { App } from './App';
import { ApiError } from './api/ApiError';
import { fetchCharacter, fetchCharacters } from './api/characters';

vi.mock('./api/characters');

beforeEach(() => {
  vi.mocked(fetchCharacters).mockReturnValue(new Promise(() => {}));
  vi.mocked(fetchCharacter).mockReturnValue(new Promise(() => {}));
});

function LocationDisplay() {
  const { pathname, search } = useLocation();
  return <p data-testid="location">{pathname + search}</p>;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationDisplay />
    </MemoryRouter>,
  );
}

describe('App routing skeleton', () => {
  it('redirects / to the characters list on page 1', () => {
    renderAt('/');
    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1');
    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
  });

  it('renders details beside the list for /characters/:id', () => {
    renderAt('/characters/3?page=2');
    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByRole('complementary', { name: 'Character details' })).toBeInTheDocument();
  });

  it('renders About', () => {
    renderAt('/about');
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders 404 for an unknown path', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
  });

  it('closes the details and keeps the search when "Go to the first page" is clicked', async () => {
    vi.mocked(fetchCharacters).mockRejectedValue(new ApiError('not-found'));
    renderAt('/characters/42?page=5&search=rick');
    expect(screen.getByRole('complementary', { name: 'Character details' })).toBeInTheDocument();

    await userEvent.click(await screen.findByRole('link', { name: 'Go to the first page' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=rick');
    expect(
      screen.queryByRole('complementary', { name: 'Character details' }),
    ).not.toBeInTheDocument();
  });
});

describe('App: a bad :id', () => {
  const character = {
    id: 1,
    name: 'Rick Sanchez',
    status: 'Alive',
    species: 'Human',
    image: '1.png',
  };

  beforeEach(() => {
    vi.mocked(fetchCharacters).mockResolvedValue({
      info: { count: 1, pages: 1 },
      results: [character],
    });
  });

  it('shows "not found" in the panel without a request for an id that is not a number', async () => {
    renderAt('/characters/abc?page=1');

    const panel = screen.getByRole('complementary', { name: 'Character details' });
    expect(await within(panel).findByRole('alert')).toHaveTextContent('Character not found.');
    expect(fetchCharacter).not.toHaveBeenCalled();
  });

  it('shows "not found" in the panel when the API answers 404, and the list keeps working', async () => {
    vi.mocked(fetchCharacter).mockRejectedValue(new ApiError('not-found'));
    renderAt('/characters/99999?page=1');

    const panel = screen.getByRole('complementary', { name: 'Character details' });
    expect(await within(panel).findByRole('alert')).toHaveTextContent('Character not found.');
    expect(fetchCharacter).toHaveBeenCalledWith(99999, expect.any(AbortSignal));
    expect(await screen.findByRole('link', { name: 'Rick Sanchez' })).toBeInTheDocument();
  });

  it('does not rewrite the URL of a bad id, and Close leads to the list with the same query', async () => {
    renderAt('/characters/abc?page=1&search=rick');
    expect(screen.getByTestId('location')).toHaveTextContent('/characters/abc?page=1&search=rick');

    await userEvent.click(
      within(screen.getByRole('complementary')).getByRole('link', { name: 'Close' }),
    );

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=rick');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});

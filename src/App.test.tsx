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

describe('App routing', () => {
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

  it('opens About from the navigation and returns to the list from it', async () => {
    renderAt('/characters?page=1');
    const nav = screen.getByRole('navigation');

    await userEvent.click(within(nav).getByRole('link', { name: 'About' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/about');
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();

    await userEvent.click(within(nav).getByRole('link', { name: 'Characters' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1');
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

describe('App: the 404 page', () => {
  it.each(['/nope', '/characters/42/extra', '/about/x'])(
    'renders 404 inside the layout for the unknown path %s',
    (path) => {
      renderAt(path);

      expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
      expect(
        within(screen.getByRole('navigation')).getByRole('link', { name: 'About' }),
      ).toBeInTheDocument();
    },
  );

  it('leads from 404 back to the first page of the list', async () => {
    renderAt('/nope?page=7&search=rick');

    await userEvent.click(screen.getByRole('link', { name: 'Back to the characters' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1');
    expect(screen.getByTestId('location')).not.toHaveTextContent('search');
    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
  });
});

describe('App: search', () => {
  it('asks the API for the search from the URL', () => {
    renderAt('/characters?page=2&search=rick');

    expect(fetchCharacters).toHaveBeenCalledWith(2, 'rick', expect.any(AbortSignal));
  });

  it('fixes the search and the page of a messy URL, both at once', () => {
    renderAt('/characters?page=abc&search=%20rick%20');

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=rick');
    expect(fetchCharacters).toHaveBeenLastCalledWith(1, 'rick', expect.any(AbortSignal));
  });

  it('searches from page 1, puts it into the URL, and closes the details', async () => {
    renderAt('/characters/5?page=3&search=rick');

    const field = screen.getByRole('searchbox', { name: 'Search by name' });
    await userEvent.clear(field);
    await userEvent.type(field, 'morty{Enter}');

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=morty');
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    expect(fetchCharacters).toHaveBeenLastCalledWith(1, 'morty', expect.any(AbortSignal));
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

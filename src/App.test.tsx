import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { App } from './App';
import { ApiError } from './api/ApiError';
import { fetchCharacters } from './api/characters';

vi.mock('./api/characters');

beforeEach(() => {
  vi.mocked(fetchCharacters).mockReturnValue(new Promise(() => {}));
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
  it('redirects / to the characters list', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
  });

  it('renders details beside the list for /characters/:id', () => {
    renderAt('/characters/3?page=2');
    expect(screen.getByRole('heading', { name: 'Characters' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Character details' })).toBeInTheDocument();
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
    expect(screen.getByRole('heading', { name: 'Character details' })).toBeInTheDocument();

    await userEvent.click(await screen.findByRole('link', { name: 'Go to the first page' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=rick');
    expect(screen.queryByRole('heading', { name: 'Character details' })).not.toBeInTheDocument();
  });
});

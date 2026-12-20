import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { useCharacters } from '../../hooks/useCharacters';
import type { CharactersState } from '../../types/character';
import { CharactersPage } from './CharactersPage';

vi.mock('../../hooks/useCharacters');

const useCharactersMock = vi.mocked(useCharacters);
const retry = vi.fn();

function LocationDisplay() {
  const { pathname, search } = useLocation();
  return <p data-testid="location">{pathname + search}</p>;
}

function renderPage(url: string, state: CharactersState) {
  useCharactersMock.mockReturnValue({ state, retry });
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/characters" element={<CharactersPage />}>
          <Route path=":id" element={<p>Details</p>} />
        </Route>
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );
}

const success: CharactersState = {
  status: 'success',
  data: {
    info: { count: 2, pages: 1 },
    results: [
      { id: 1, name: 'Rick Sanchez', status: 'Alive', species: 'Human', image: '1.png' },
      { id: 2, name: 'Morty Smith', status: 'Alive', species: 'Human', image: '2.png' },
    ],
  },
};

beforeEach(() => {
  retry.mockReset();
  useCharactersMock.mockReset();
});

describe('CharactersPage: data', () => {
  it.each([
    ['/characters', 1, ''],
    ['/characters?page=02', 2, ''],
    ['/characters?page=2&search=rick', 2, 'rick'],
    ['/characters?search=%20rick%20', 1, 'rick'],
  ])('asks for the normalized page and search when the URL is %j', (url, page, search) => {
    renderPage(url, { status: 'loading' });

    expect(useCharactersMock).toHaveBeenCalledWith(page, search);
  });

  it('shows the search form with the search from the URL', () => {
    renderPage('/characters?page=1&search=rick', { status: 'loading' });

    expect(screen.getByRole('searchbox', { name: 'Search by name' })).toHaveValue('rick');
  });

  it('shows a loading indicator while loading', () => {
    renderPage('/characters?page=1', { status: 'loading' });

    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('lists the characters as links to their details, keeping the query', () => {
    renderPage('/characters?page=2', success);

    expect(screen.getByRole('link', { name: 'Rick Sanchez' })).toHaveAttribute(
      'href',
      '/characters/1?page=2',
    );
    expect(screen.getByRole('link', { name: 'Morty Smith' })).toHaveAttribute(
      'href',
      '/characters/2?page=2',
    );
  });
});

describe('CharactersPage: pagination', () => {
  it('shows the pagination with the page from the URL and the total from the data', () => {
    const data = { ...success.data, info: { count: 100, pages: 5 } };
    renderPage('/characters?page=2', { status: 'success', data });

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 2 of 5');
  });

  it('does not show the pagination until the data is loaded', () => {
    renderPage('/characters?page=2', { status: 'loading' });

    expect(screen.queryByRole('navigation', { name: 'Pagination' })).not.toBeInTheDocument();
  });
});

describe('CharactersPage: errors', () => {
  it('shows "nothing found" without actions for a 404 on page 1', () => {
    renderPage('/characters?page=1', { status: 'error', error: 'not-found' });

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Nothing found for this search.');
    expect(within(alert).queryByRole('button')).not.toBeInTheDocument();
    expect(within(alert).queryByRole('link')).not.toBeInTheDocument();
  });

  it('links to the first page, keeping the search and closing the details', async () => {
    renderPage('/characters/42?page=5&search=rick', { status: 'error', error: 'not-found' });
    const link = screen.getByRole('link', { name: 'Go to the first page' });

    expect(screen.getByRole('alert')).toHaveTextContent('Nothing found on this page.');
    expect(screen.getByText('Details')).toBeInTheDocument();
    expect(link).toHaveAttribute('href', '/characters?page=1&search=rick');

    await userEvent.click(link);

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=1&search=rick');
    expect(screen.queryByText('Details')).not.toBeInTheDocument();
  });

  it('shows a Retry button for a retryable error and calls retry on click', async () => {
    renderPage('/characters?page=1', { status: 'error', error: 'server' });

    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));

    expect(retry).toHaveBeenCalledTimes(1);
  });
});

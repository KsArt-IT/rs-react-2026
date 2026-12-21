import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router';
import { Pagination } from './Pagination';

function LocationDisplay() {
  const { pathname, search } = useLocation();
  return <p data-testid="location">{pathname + search}</p>;
}

function renderPagination(url: string, page: number, totalPages: number) {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/characters"
          element={
            <>
              <Pagination page={page} totalPages={totalPages} />
              <Outlet />
            </>
          }
        >
          <Route path=":id" element={<p>Details</p>} />
        </Route>
      </Routes>
      <LocationDisplay />
    </MemoryRouter>,
  );
}

describe('Pagination', () => {
  it('shows the current page and the total', () => {
    renderPagination('/characters?page=2', 2, 5);

    expect(screen.getByRole('navigation', { name: 'Pagination' })).toHaveTextContent('Page 2 of 5');
  });

  it('links to the previous and the next page, keeping the search', () => {
    renderPagination('/characters?page=2&search=rick', 2, 5);

    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/characters?page=1&search=rick',
    );
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute(
      'href',
      '/characters?page=3&search=rick',
    );
  });

  it('goes to the next page and closes the details when Next is clicked', async () => {
    renderPagination('/characters/42?page=2&search=rick', 2, 5);
    expect(screen.getByText('Details')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'Next' }));

    expect(screen.getByTestId('location')).toHaveTextContent('/characters?page=3&search=rick');
    expect(screen.queryByText('Details')).not.toBeInTheDocument();
  });
});

describe('Pagination: edges', () => {
  it('has no link to the previous page on the first page', () => {
    renderPagination('/characters?page=1', 1, 5);

    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
    expect(screen.getByText('Previous')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'Next' })).toBeInTheDocument();
  });

  it('has no link to the next page on the last page', () => {
    renderPagination('/characters?page=5', 5, 5);

    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
    expect(screen.getByText('Next')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'Previous' })).toBeInTheDocument();
  });
});

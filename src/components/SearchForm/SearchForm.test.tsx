import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation, useNavigate } from 'react-router';
import { useSearch } from '../../hooks/useSearch';
import { SearchForm } from './SearchForm';

function Harness() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  return (
    <>
      <SearchForm search={useSearch()} />
      <p data-testid="location">{pathname + search}</p>
      <button
        type="button"
        onClick={() => {
          void navigate(-1);
        }}
      >
        Back
      </button>
    </>
  );
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Harness />
    </MemoryRouter>,
  );
}

const field = () => screen.getByRole('searchbox', { name: 'Search by name' });
const location = () => screen.getByTestId('location');

describe('SearchForm: the field', () => {
  it.each([
    ['/characters?page=1&search=rick', 'rick'],
    ['/characters?page=1', ''],
  ])('for the URL %j shows %j in the field', (url, value) => {
    renderAt(url);

    expect(field()).toHaveValue(value);
  });
});

describe('SearchForm: submit', () => {
  it('puts the search into the URL only on submit, and goes back to the first page', async () => {
    renderAt('/characters?page=3');

    await userEvent.type(field(), 'morty');
    expect(location()).toHaveTextContent('/characters?page=3');

    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(location()).toHaveTextContent('/characters?page=1&search=morty');
  });

  it('trims the search, in the URL and in the field', async () => {
    renderAt('/characters?page=1');

    await userEvent.type(field(), '  rick  {Enter}');

    expect(location()).toHaveTextContent('/characters?page=1&search=rick');
    expect(field()).toHaveValue('rick');
  });

  it('removes the search from the URL when the field is emptied', async () => {
    renderAt('/characters?page=4&search=rick');

    await userEvent.clear(field());
    await userEvent.type(field(), '{Enter}');

    expect(location()).toHaveTextContent('/characters?page=1');
    expect(location()).not.toHaveTextContent('search');
  });

  it('stays on the same page when the search did not change', async () => {
    renderAt('/characters?page=3&search=rick');

    await userEvent.type(field(), '{Enter}');

    expect(location()).toHaveTextContent('/characters?page=3&search=rick');
  });
});

describe('SearchForm: the URL changes from outside', () => {
  it('shows the search of the URL again after Back', async () => {
    renderAt('/characters?page=1&search=rick');

    await userEvent.clear(field());
    await userEvent.type(field(), 'morty{Enter}');
    expect(field()).toHaveValue('morty');

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));

    expect(location()).toHaveTextContent('/characters?page=1&search=rick');
    expect(field()).toHaveValue('rick');
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

const onSearch = vi.fn();

function renderSearchBar(isSearching = false) {
  render(<SearchBar onSearch={onSearch} isSearching={isSearching} />);
  return {
    user: userEvent.setup(),
    cityInput: screen.getByRole('searchbox', { name: 'City' }),
    unitsSelect: screen.getByRole('combobox', { name: 'Units' }),
    searchButton: screen.getByRole('button', { name: 'Search' }),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SearchBar', () => {
  it('searches only on submit, in metric units by default', async () => {
    const { user, cityInput, searchButton } = renderSearchBar();

    await user.type(cityInput, 'Berlin');
    expect(onSearch).not.toHaveBeenCalled();

    await user.click(searchButton);
    expect(onSearch).toHaveBeenCalledExactlyOnceWith('Berlin', 'metric');
  });

  it('submits with Enter, trimmed, in the selected units', async () => {
    const { user, cityInput, unitsSelect } = renderSearchBar();

    await user.selectOptions(unitsSelect, 'Imperial (°F)');
    await user.type(cityInput, '  New York {Enter}');

    expect(onSearch).toHaveBeenCalledExactlyOnceWith('New York', 'imperial');
  });

  it('keeps the typed text after submit (it can be corrected and searched again)', async () => {
    const { user, cityInput } = renderSearchBar();

    await user.type(cityInput, 'Paris{Enter}');

    expect(cityInput).toHaveValue('Paris');
  });

  it('disables Search and ignores Enter while the city is empty or only spaces', async () => {
    const { user, cityInput, searchButton } = renderSearchBar();

    await user.type(cityInput, '   {Enter}');

    expect(searchButton).toBeDisabled();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('disables Search while a search is running', async () => {
    const { user, cityInput, searchButton } = renderSearchBar(true);

    await user.type(cityInput, 'Paris{Enter}');

    expect(searchButton).toBeDisabled();
    expect(onSearch).not.toHaveBeenCalled();
  });
});

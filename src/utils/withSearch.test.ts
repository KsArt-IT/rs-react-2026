import { withSearch } from './withSearch';

describe('withSearch', () => {
  it('sets the search and keeps the other parameters', () => {
    expect(withSearch(new URLSearchParams('page=3&search=rick'), 'morty').toString()).toBe(
      'page=3&search=morty',
    );
  });

  it('adds the search when there was none', () => {
    expect(withSearch(new URLSearchParams('page=2'), 'rick').toString()).toBe('page=2&search=rick');
  });

  it('removes `search` for an empty search', () => {
    expect(withSearch(new URLSearchParams('page=3&search=rick'), '').toString()).toBe('page=3');
  });

  it('does not change the given params', () => {
    const params = new URLSearchParams('page=3&search=rick');
    withSearch(params, 'morty');
    expect(params.toString()).toBe('page=3&search=rick');
  });
});

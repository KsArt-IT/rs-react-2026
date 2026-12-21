import { withPage } from './withPage';

describe('withPage', () => {
  it('adds page next to the other parameters when it is missing', () => {
    expect(withPage(new URLSearchParams('search=rick'), 1).toString()).toBe('search=rick&page=1');
  });

  it('replaces an existing page and keeps the other parameters', () => {
    expect(withPage(new URLSearchParams('search=rick&page=5'), 1).toString()).toBe(
      'search=rick&page=1',
    );
  });

  it('does not change the original params', () => {
    const original = new URLSearchParams('search=rick&page=5');

    withPage(original, 1);

    expect(original.toString()).toBe('search=rick&page=5');
  });
});

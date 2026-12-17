import { parsePage } from './parsePage';

describe('parsePage', () => {
  it('keeps a canonical page and does not ask to replace the URL', () => {
    expect(parsePage('1')).toEqual({ page: 1, shouldReplace: false });
    expect(parsePage('5')).toEqual({ page: 5, shouldReplace: false });
    expect(parsePage('999')).toEqual({ page: 999, shouldReplace: false });
  });

  it('falls back to page 1 and asks to replace when page is missing', () => {
    expect(parsePage(null)).toEqual({ page: 1, shouldReplace: true });
  });

  it.each(['abc', '0', '-3', '1.5', '', ' 2', '2 ', '2abc', '+2', '1e2'])(
    'falls back to page 1 and asks to replace for invalid value %j',
    (raw) => {
      expect(parsePage(raw)).toEqual({ page: 1, shouldReplace: true });
    },
  );

  it.each([
    ['02', 2],
    ['002', 2],
    ['010', 10],
  ])('keeps the intended page and asks to replace for non-canonical %j', (raw, page) => {
    expect(parsePage(raw)).toEqual({ page, shouldReplace: true });
  });

  it('falls back to page 1 for numbers beyond the safe integer range', () => {
    expect(parsePage('99999999999999999999')).toEqual({ page: 1, shouldReplace: true });
  });
});

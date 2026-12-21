import { parseSearch } from './parseSearch';

describe('parseSearch', () => {
  it.each([
    [null, ''],
    ['', ''],
    ['   ', ''],
    ['rick', 'rick'],
    ['  rick  ', 'rick'],
    ['rick sanchez', 'rick sanchez'],
  ])('turns %j into %j', (raw, expected) => {
    expect(parseSearch(raw)).toBe(expected);
  });
});

import { parseId } from './parseId';

describe('parseId', () => {
  it.each([
    ['1', 1],
    ['42', 42],
  ])('returns the number for the canonical id %j', (raw, id) => {
    expect(parseId(raw)).toBe(id);
  });

  it.each([undefined, '', 'abc', '0', '-3', '1.5', '007', ' 4', '4abc', '99999999999999999999'])(
    'returns null for the invalid id %j',
    (raw) => {
      expect(parseId(raw)).toBeNull();
    },
  );
});

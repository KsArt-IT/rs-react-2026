import { requestKey } from './requestKey';

describe('requestKey', () => {
  it('returns the same key for the same request', () => {
    expect(requestKey(2, 'rick')).toBe(requestKey(2, 'rick'));
  });

  it.each([
    ['page', requestKey(3, 'rick')],
    ['search', requestKey(2, 'morty')],
  ])('returns another key when the %s differs', (_name, other) => {
    expect(other).not.toBe(requestKey(2, 'rick'));
  });
});

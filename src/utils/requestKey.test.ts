import { requestKey } from './requestKey';

describe('requestKey', () => {
  it('returns the same key for the same request', () => {
    expect(requestKey(2, 'rick', 0)).toBe(requestKey(2, 'rick', 0));
  });

  it.each([
    ['page', requestKey(3, 'rick', 0)],
    ['search', requestKey(2, 'morty', 0)],
    ['attempt', requestKey(2, 'rick', 1)],
  ])('returns another key when the %s differs', (_name, other) => {
    expect(other).not.toBe(requestKey(2, 'rick', 0));
  });
});

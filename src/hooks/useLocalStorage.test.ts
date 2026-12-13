import { renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'test:value';
const OTHER_KEY = 'test:other';
const FALLBACK = 0;

function parseNumber(raw: unknown): number {
  if (typeof raw !== 'number') {
    throw new TypeError('Not a number');
  }
  return raw;
}

function renderStorage() {
  return renderHook(({ storageKey }) => useLocalStorage(storageKey, FALLBACK, parseNumber), {
    initialProps: { storageKey: KEY },
  });
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocalStorage: reading', () => {
  it('returns the fallback when the key is missing', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, 'fallback', String));

    expect(result.current.initialValue).toBe('fallback');
  });

  it('returns the parsed stored value and reads the storage only once', () => {
    localStorage.setItem(KEY, '1');
    const { result, rerender } = renderStorage();

    expect(result.current.initialValue).toBe(1);

    localStorage.setItem(KEY, '2');
    rerender({ storageKey: KEY });

    expect(result.current.initialValue).toBe(1);
  });
});

describe('useLocalStorage: reading broken or unavailable storage', () => {
  it.each([
    ['invalid JSON', '{broken'],
    ['data that parse rejects', '"not a number"'],
  ])('returns the fallback for %s', (_case, stored) => {
    localStorage.setItem(KEY, stored);

    const { result } = renderStorage();

    expect(result.current.initialValue).toBe(FALLBACK);
  });

  it('returns the fallback when the storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError');
    });

    const { result } = renderStorage();

    expect(result.current.initialValue).toBe(FALLBACK);
  });
});

describe('useLocalStorage: writing', () => {
  it('writes the value as JSON under the key', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, '', String));

    result.current.save('London');

    expect(localStorage.getItem(KEY)).toBe('"London"');
  });

  it('keeps save the same function between renders', () => {
    const { result, rerender } = renderStorage();
    const firstSave = result.current.save;

    rerender({ storageKey: KEY });

    expect(result.current.save).toBe(firstSave);
  });

  it('keeps using the first key after the key changes', () => {
    localStorage.setItem(OTHER_KEY, '9');
    const { result, rerender } = renderStorage();

    rerender({ storageKey: OTHER_KEY });
    result.current.save(7);

    expect(result.current.initialValue).toBe(FALLBACK);
    expect(localStorage.getItem(KEY)).toBe('7');
    expect(localStorage.getItem(OTHER_KEY)).toBe('9');
  });

  it('ignores a failing write without throwing or logging', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    const consoleError = vi.spyOn(console, 'error');
    const { result } = renderStorage();

    expect(() => result.current.save(7)).not.toThrow();
    expect(consoleError).not.toHaveBeenCalled();
  });
});

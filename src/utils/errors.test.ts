import type { MockInstance } from 'vitest';
import { UNKNOWN_ERROR } from '../constants/messages';
import { reportError, UserFacingError } from './errors';

describe('UserFacingError', () => {
  it('is an Error and a UserFacingError (the contract reportError relies on)', () => {
    const error = new UserFacingError('No connection.');

    expect(error).toBeInstanceOf(UserFacingError);
    expect(error).toBeInstanceOf(Error);
  });

  it('names itself in logs and stack traces', () => {
    const error = new UserFacingError('No connection.');

    expect(error.name).toBe('UserFacingError');
    expect(String(error)).toBe('UserFacingError: No connection.');
  });
});

describe('reportError', () => {
  let consoleError: MockInstance<typeof console.error>;

  beforeEach(() => {
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns the message of a UserFacingError and logs nothing', () => {
    expect(reportError(new UserFacingError('No connection.'))).toBe('No connection.');
    expect(consoleError).not.toHaveBeenCalled();
  });

  it.each<[string, unknown]>([
    ['a plain Error', new TypeError("Cannot read properties of undefined (reading 'temp')")],
    ['a string', 'offline'],
    ['undefined', undefined],
    ['an object that only looks like a UserFacingError', { name: 'UserFacingError', message: 'x' }],
  ])('returns the generic message for %s and logs the original', (_case, error) => {
    expect(reportError(error)).toBe(UNKNOWN_ERROR);
    expect(consoleError).toHaveBeenCalledExactlyOnceWith(error);
  });
});

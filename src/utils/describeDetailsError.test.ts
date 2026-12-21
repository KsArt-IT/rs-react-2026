import type { ApiErrorKind } from '../types/api';
import { describeDetailsError } from './describeDetailsError';
import { describeError } from './describeError';

describe('describeDetailsError', () => {
  it('says the character was not found, without an action', () => {
    expect(describeDetailsError('not-found')).toEqual({
      message: 'Character not found.',
      action: 'none',
    });
  });

  it.each<ApiErrorKind>(['server', 'network', 'invalid-response'])(
    'reads %j the same as in the list, with a retry',
    (kind) => {
      expect(describeDetailsError(kind)).toEqual(describeError(kind, 1));
      expect(describeDetailsError(kind).action).toBe('retry');
    },
  );
});

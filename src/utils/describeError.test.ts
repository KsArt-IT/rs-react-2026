import type { ApiErrorKind } from '../types/api';
import { describeError } from './describeError';

describe('describeError', () => {
  it('says nothing was found for the search on page 1, without an action', () => {
    expect(describeError('not-found', 1)).toEqual({
      message: 'Nothing found for this search.',
      action: 'none',
    });
  });

  it('offers the first page when nothing is found on a later page', () => {
    expect(describeError('not-found', 2)).toEqual({
      message: 'Nothing found on this page.',
      action: 'first-page',
    });
  });

  it.each<[ApiErrorKind, string]>([
    ['server', 'The server could not handle the request, please try again later.'],
    ['network', 'No internet connection. Check it and try again.'],
    ['invalid-response', 'Could not process the server response.'],
  ])('describes %j with its own message and a retry', (kind, message) => {
    expect(describeError(kind, 1)).toEqual({ message, action: 'retry' });
  });

  it.each<ApiErrorKind>(['server', 'network', 'invalid-response'])(
    'does not depend on the page for %j',
    (kind) => {
      expect(describeError(kind, 5)).toEqual(describeError(kind, 1));
    },
  );
});

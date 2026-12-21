import { DEFAULT_PAGE } from '../constants/page';
import type { ApiErrorKind } from '../types/api';
import type { ErrorView } from '../types/error';

export function describeError(kind: ApiErrorKind, page: number): ErrorView {
  switch (kind) {
    case 'not-found':
      return page === DEFAULT_PAGE
        ? { message: 'Nothing found for this search.', action: 'none' }
        : { message: 'Nothing found on this page.', action: 'first-page' };
    case 'server':
      return {
        message: 'The server could not handle the request, please try again later.',
        action: 'retry',
      };
    case 'network':
      return { message: 'No internet connection. Check it and try again.', action: 'retry' };
    case 'invalid-response':
      return { message: 'Could not process the server response.', action: 'retry' };
    default:
      return kind satisfies never;
  }
}

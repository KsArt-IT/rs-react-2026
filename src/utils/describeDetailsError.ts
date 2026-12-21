import { DEFAULT_PAGE } from '../constants/page';
import type { ApiErrorKind } from '../types/api';
import type { ErrorView } from '../types/error';
import { describeError } from './describeError';

export function describeDetailsError(kind: ApiErrorKind): ErrorView {
  if (kind === 'not-found') {
    return { message: 'Character not found.', action: 'none' };
  }
  return describeError(kind, DEFAULT_PAGE);
}

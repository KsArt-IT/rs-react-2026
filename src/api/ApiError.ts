import type { ApiErrorKind } from '../types/api';

export class ApiError extends Error {
  readonly kind: ApiErrorKind;

  constructor(kind: ApiErrorKind, options?: ErrorOptions) {
    super(`API error: ${kind}`, options);
    this.name = 'ApiError';
    this.kind = kind;
  }
}

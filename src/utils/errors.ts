import { UNKNOWN_ERROR } from '../constants/messages';

export class UserFacingError extends Error {
  override name = 'UserFacingError';
}

export function reportError(error: unknown): string {
  if (error instanceof UserFacingError) {
    return error.message;
  }
  // Expected failures (network, service) are UserFacingError and never log, so the console stays clean.
  // Anything else is a bug: the user gets a generic text, the original is logged for the developer.
  console.error(error);
  return UNKNOWN_ERROR;
}

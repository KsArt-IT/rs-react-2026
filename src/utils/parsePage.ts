import { DEFAULT_PAGE } from '../constants/page';
import type { ParsedPage } from '../types/page';

export function parsePage(raw: string | null): ParsedPage {
  if (raw === null || !/^\d+$/u.test(raw)) {
    return { page: DEFAULT_PAGE, shouldReplace: true };
  }

  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1) {
    return { page: DEFAULT_PAGE, shouldReplace: true };
  }

  return { page: value, shouldReplace: String(value) !== raw };
}

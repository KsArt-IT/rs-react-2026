export function parseId(raw: string | undefined): number | null {
  if (raw === undefined || !/^[1-9]\d*$/u.test(raw)) {
    return null;
  }
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

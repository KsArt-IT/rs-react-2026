export function parseSearch(raw: string | null): string {
  return (raw ?? '').trim();
}

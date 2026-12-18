export function requestKey(page: number, search: string, attempt: number): string {
  return `${page}|${search}|${attempt}`;
}

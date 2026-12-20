export function withSearch(params: URLSearchParams, search: string): URLSearchParams {
  const next = new URLSearchParams(params);
  if (search) {
    next.set('search', search);
  } else {
    next.delete('search');
  }
  return next;
}

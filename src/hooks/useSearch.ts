import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { parseSearch } from '../utils/parseSearch';
import { withSearch } from '../utils/withSearch';

export function useSearch(): string {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get('search');
  const search = parseSearch(raw);
  const shouldReplace = raw !== (search || null);

  useEffect(() => {
    if (!shouldReplace) {
      return;
    }
    setSearchParams((prev) => withSearch(prev, search), { replace: true });
  }, [shouldReplace, search, setSearchParams]);

  return search;
}

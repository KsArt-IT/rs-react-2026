import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { parsePage } from '../utils/parsePage';
import { withPage } from '../utils/withPage';

export function usePage(): number {
  const [searchParams, setSearchParams] = useSearchParams();
  const { page, shouldReplace } = parsePage(searchParams.get('page'));

  useEffect(() => {
    if (!shouldReplace) {
      return;
    }
    setSearchParams((prev) => withPage(prev, page), { replace: true });
  }, [shouldReplace, page, setSearchParams]);

  return page;
}

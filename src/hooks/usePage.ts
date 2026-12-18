import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { parsePage } from '../utils/parsePage';

export function usePage(): number {
  const [searchParams, setSearchParams] = useSearchParams();
  const { page, shouldReplace } = parsePage(searchParams.get('page'));

  useEffect(() => {
    if (!shouldReplace) {
      return;
    }
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('page', String(page));
        return next;
      },
      { replace: true },
    );
  }, [shouldReplace, page, setSearchParams]);

  return page;
}

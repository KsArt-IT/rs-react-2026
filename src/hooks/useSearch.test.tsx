import { act, renderHook } from '@testing-library/react';
import { useEffect, type ReactNode } from 'react';
import {
  MemoryRouter,
  NavigationType,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router';
import { useSearch } from './useSearch';

interface RouterSnapshot {
  pathname: string;
  search: string;
  navigationType: NavigationType;
  navigate: ReturnType<typeof useNavigate>;
}

function setup(entries: string[]) {
  let snapshot: RouterSnapshot | null = null;

  function Probe() {
    const { pathname, search } = useLocation();
    const navigationType = useNavigationType();
    const navigate = useNavigate();
    useEffect(() => {
      snapshot = { pathname, search, navigationType, navigate };
    });
    return null;
  }

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={entries}>
        <Probe />
        {children}
      </MemoryRouter>
    );
  }

  const { result } = renderHook(() => useSearch(), { wrapper: Wrapper });

  function getRouter(): RouterSnapshot {
    if (!snapshot) {
      throw new Error('Probe has not rendered');
    }
    return snapshot;
  }

  return { result, getRouter };
}

describe('useSearch', () => {
  it.each([
    ['/characters?page=2&search=rick', 'rick'],
    ['/characters?page=2', ''],
  ])('for the canonical URL %j returns %j and does not touch the URL', (url, expected) => {
    const { result, getRouter } = setup([url]);

    expect(result.current).toBe(expected);
    expect(getRouter().search).toBe(url.slice('/characters'.length));
    expect(getRouter().navigationType).toBe(NavigationType.Pop);
  });

  it('trims the search in the URL, keeping the other parameters', () => {
    const { result, getRouter } = setup(['/characters?page=2&search=%20rick%20']);

    expect(result.current).toBe('rick');
    expect(getRouter().search).toBe('?page=2&search=rick');
  });

  it.each(['/characters?page=2&search=', '/characters?page=2&search=%20%20'])(
    'removes an empty search from the URL (%j)',
    (url) => {
      const { result, getRouter } = setup([url]);

      expect(result.current).toBe('');
      expect(getRouter().search).toBe('?page=2');
    },
  );

  it('fixes the URL by replacing the history entry, not by adding one', () => {
    const { getRouter } = setup(['/start', '/characters?search=%20rick']);

    expect(getRouter().search).toBe('?search=rick');

    act(() => {
      void getRouter().navigate(-1);
    });
    expect(getRouter().pathname).toBe('/start');
  });
});

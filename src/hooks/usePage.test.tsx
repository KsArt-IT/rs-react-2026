import { act, renderHook } from '@testing-library/react';
import { useEffect, type ReactNode } from 'react';
import {
  MemoryRouter,
  NavigationType,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router';
import { usePage } from './usePage';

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

  const { result } = renderHook(() => usePage(), { wrapper: Wrapper });

  function getRouter(): RouterSnapshot {
    if (!snapshot) {
      throw new Error('Probe has not rendered');
    }
    return snapshot;
  }

  return { result, getRouter };
}

describe('usePage', () => {
  it('returns a canonical page and does not touch the URL', () => {
    const { result, getRouter } = setup(['/characters?page=5']);
    expect(result.current).toBe(5);
    expect(getRouter().search).toBe('?page=5');
    expect(getRouter().navigationType).toBe(NavigationType.Pop);
  });

  it('adds ?page=1 when page is missing', () => {
    const { result, getRouter } = setup(['/characters']);
    expect(result.current).toBe(1);
    expect(getRouter().search).toBe('?page=1');
  });

  it('keeps the page number but rewrites a non-canonical value (02 -> 2)', () => {
    const { result, getRouter } = setup(['/characters?page=02']);
    expect(result.current).toBe(2);
    expect(getRouter().search).toBe('?page=2');
  });

  it('keeps other query parameters when it adds page', () => {
    const { getRouter } = setup(['/characters?search=rick']);
    expect(getRouter().search).toBe('?search=rick&page=1');
  });

  it('replaces the history entry instead of adding a new one', () => {
    const { result, getRouter } = setup(['/start', '/characters?page=abc']);
    expect(result.current).toBe(1);
    expect(getRouter().search).toBe('?page=1');
    expect(getRouter().navigationType).toBe(NavigationType.Replace);

    act(() => {
      void getRouter().navigate(-1);
    });
    expect(getRouter().pathname).toBe('/start');
  });
});

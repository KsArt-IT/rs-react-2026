import { act, renderHook, waitFor } from '@testing-library/react';
import { ApiError } from '../api/ApiError';
import { fetchCharacters } from '../api/characters';
import type { CharactersResponse } from '../types/character';
import { useCharacters } from './useCharacters';

vi.mock('../api/characters');

const fetchMock = vi.mocked(fetchCharacters);

function makeResponse(id: number): CharactersResponse {
  return {
    info: { count: 1, pages: 10 },
    results: [
      { id, name: `Character ${id}`, status: 'Alive', species: 'Human', image: `${id}.png` },
    ],
  };
}

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
}

function deferred<T>(): Deferred<T> {
  const handlers: Partial<Pick<Deferred<T>, 'resolve' | 'reject'>> = {};
  const promise = new Promise<T>((resolve, reject) => {
    handlers.resolve = resolve;
    handlers.reject = reject;
  });
  const { resolve, reject } = handlers;
  if (!resolve || !reject) {
    throw new Error('Promise executor did not run');
  }
  return { promise, resolve, reject };
}

function pending(): Promise<CharactersResponse> {
  return deferred<CharactersResponse>().promise;
}

function settle(action: () => void) {
  return act(() => Promise.resolve(action()));
}

function signalOfCall(index: number): AbortSignal {
  const signal = fetchMock.mock.calls[index]?.[2];
  if (!signal) {
    throw new Error(`fetchCharacters call #${index} was not made`);
  }
  return signal;
}

function renderCharacters(page: number, search = '') {
  return renderHook((props) => useCharacters(props.page, props.search), {
    initialProps: { page, search },
  });
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe('useCharacters: results', () => {
  it('starts in loading', () => {
    fetchMock.mockReturnValue(pending());

    const { result } = renderCharacters(1);

    expect(result.current.state).toEqual({ status: 'loading' });
  });

  it('requests the page and the search with a signal that is not aborted', () => {
    fetchMock.mockReturnValue(pending());

    renderCharacters(2, 'rick');

    expect(fetchMock).toHaveBeenCalledWith(2, 'rick', expect.any(AbortSignal));
    expect(signalOfCall(0).aborted).toBe(false);
  });

  it('ends in success with the loaded data', async () => {
    fetchMock.mockResolvedValue(makeResponse(1));

    const { result } = renderCharacters(1);

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: makeResponse(1) });
    });
  });

  it('ends in an error state that holds only the kind, not the error object', async () => {
    fetchMock.mockRejectedValue(new ApiError('server'));

    const { result } = renderCharacters(1);

    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'error', error: 'server' });
    });
  });
});

describe('useCharacters: changing the request', () => {
  it('shows loading, not the old data, when the page changes', async () => {
    fetchMock.mockResolvedValueOnce(makeResponse(1)).mockReturnValueOnce(pending());
    const { result, rerender } = renderCharacters(1);
    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    rerender({ page: 2, search: '' });

    expect(result.current.state).toEqual({ status: 'loading' });
  });

  it.each([
    ['page', { page: 2, search: 'rick' }],
    ['search', { page: 1, search: 'morty' }],
  ])('requests again when the %s changes', (_name, next) => {
    fetchMock.mockReturnValue(pending());
    const { rerender } = renderCharacters(1, 'rick');

    rerender(next);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(next.page, next.search, expect.any(AbortSignal));
  });

  it('does not request again when a re-render keeps page and search', () => {
    fetchMock.mockReturnValue(pending());
    const { rerender } = renderCharacters(1, 'rick');

    rerender({ page: 1, search: 'rick' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('useCharacters: returning to an earlier request', () => {
  it('shows loading when going back to a page whose data was shown before', async () => {
    fetchMock
      .mockResolvedValueOnce(makeResponse(1))
      .mockReturnValueOnce(pending())
      .mockReturnValueOnce(pending());
    const { result, rerender } = renderCharacters(1);
    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    rerender({ page: 2, search: '' });
    rerender({ page: 1, search: '' });

    expect(result.current.state).toEqual({ status: 'loading' });
  });
});

function setupTwoPages() {
  const page2 = deferred<CharactersResponse>();
  const page3 = deferred<CharactersResponse>();
  fetchMock.mockReturnValueOnce(page2.promise).mockReturnValueOnce(page3.promise);
  const hook = renderCharacters(2);
  hook.rerender({ page: 3, search: '' });
  return { page2, page3, ...hook };
}

describe('useCharacters: stale requests', () => {
  it('ignores page 2 data that arrives after moving to page 3', async () => {
    const { page2, page3, result } = setupTwoPages();

    await settle(() => {
      page2.resolve(makeResponse(2));
    });
    expect(result.current.state).toEqual({ status: 'loading' });

    await settle(() => {
      page3.resolve(makeResponse(3));
    });
    expect(result.current.state).toEqual({ status: 'success', data: makeResponse(3) });
  });

  it('keeps page 3 data when the stale page 2 data arrives later', async () => {
    const { page2, page3, result } = setupTwoPages();

    await settle(() => {
      page3.resolve(makeResponse(3));
    });
    await settle(() => {
      page2.resolve(makeResponse(2));
    });

    expect(result.current.state).toEqual({ status: 'success', data: makeResponse(3) });
  });

  it('ignores an error of the stale request', async () => {
    const { page2, page3, result } = setupTwoPages();

    await settle(() => {
      page3.resolve(makeResponse(3));
    });
    await settle(() => {
      page2.reject(new ApiError('server'));
    });

    expect(result.current.state).toEqual({ status: 'success', data: makeResponse(3) });
  });
});

describe('useCharacters: aborting', () => {
  it('aborts the previous request when the page changes', () => {
    setupTwoPages();

    expect(signalOfCall(0).aborted).toBe(true);
    expect(signalOfCall(1).aborted).toBe(false);
  });

  it('aborts the request on unmount', () => {
    fetchMock.mockReturnValue(pending());
    const { unmount } = renderCharacters(1);

    unmount();

    expect(signalOfCall(0).aborted).toBe(true);
  });
});

describe('useCharacters: retry', () => {
  it('repeats the same request after an error and ends in success', async () => {
    const second = deferred<CharactersResponse>();
    fetchMock.mockRejectedValueOnce(new ApiError('network')).mockReturnValueOnce(second.promise);
    const { result } = renderCharacters(2, 'rick');
    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'error', error: 'network' });
    });

    act(() => {
      result.current.retry();
    });

    expect(result.current.state).toEqual({ status: 'loading' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(2, 'rick', expect.any(AbortSignal));

    await settle(() => {
      second.resolve(makeResponse(2));
    });
    expect(result.current.state).toEqual({ status: 'success', data: makeResponse(2) });
  });
});

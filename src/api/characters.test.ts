import type { Character, CharactersResponse } from '../types/character';
import { ApiError } from './ApiError';
import { fetchCharacters } from './characters';

function makeCharacter(id: number): Character {
  return { id, name: `Character ${id}`, status: 'Alive', species: 'Human', image: `${id}.png` };
}

const validBody: CharactersResponse = {
  info: { count: 2, pages: 1 },
  results: [makeCharacter(1), makeCharacter(2)],
};

const fetchMock = vi.fn<typeof fetch>();

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function responseWithBody(json: () => Promise<unknown>): Response {
  const response = new Response(null, { status: 200 });
  vi.spyOn(response, 'json').mockImplementation(json);
  return response;
}

function lastUrl(): URL {
  const [input] = fetchMock.mock.calls.at(-1) ?? [];
  return new URL(String(input));
}

function load(page = 1, search = '') {
  return fetchCharacters(page, search, new AbortController().signal);
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCharacters: request', () => {
  it('returns the parsed body on success', async () => {
    fetchMock.mockResolvedValue(jsonResponse(validBody));

    await expect(load()).resolves.toEqual(validBody);
  });

  it('sends the page number and the signal to fetch', async () => {
    fetchMock.mockResolvedValue(jsonResponse(validBody));
    const { signal } = new AbortController();

    await fetchCharacters(2, '', signal);

    expect(lastUrl().searchParams.get('page')).toBe('2');
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ signal });
  });

  it('sends the search as `name`, URL-encoded', async () => {
    fetchMock.mockResolvedValue(jsonResponse(validBody));

    await load(1, 'rick & morty');

    expect(lastUrl().searchParams.get('name')).toBe('rick & morty');
  });

  it('omits `name` when the search is empty', async () => {
    fetchMock.mockResolvedValue(jsonResponse(validBody));

    await load(1, '');

    expect(lastUrl().searchParams.has('name')).toBe(false);
  });
});

describe('fetchCharacters: errors', () => {
  it.each([
    ['not-found', 404],
    ['server', 500],
    ['server', 429],
  ])('throws an ApiError with kind %j for HTTP %i', async (kind, status) => {
    fetchMock.mockResolvedValue(jsonResponse({ error: 'x' }, status));

    const result = load();

    await expect(result).rejects.toBeInstanceOf(ApiError);
    await expect(result).rejects.toMatchObject({ kind });
  });

  it('maps a rejected fetch to network', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(load()).rejects.toMatchObject({ kind: 'network' });
  });

  it('maps a body that is not JSON (e.g. a proxy stub page) to invalid-response', async () => {
    fetchMock.mockResolvedValue(new Response('<html>stub</html>', { status: 200 }));

    await expect(load()).rejects.toMatchObject({ kind: 'invalid-response' });
  });

  it('maps a connection dropped while reading the body to network', async () => {
    fetchMock.mockResolvedValue(
      responseWithBody(() => Promise.reject(new TypeError('terminated'))),
    );

    await expect(load()).rejects.toMatchObject({ kind: 'network' });
  });

  it.each([
    ['an empty object', {}],
    ['no results', { info: { count: 0, pages: 0 } }],
    ['info.pages as a string', { info: { count: 1, pages: '1' }, results: [] }],
    ['a result without a name', { info: { count: 1, pages: 1 }, results: [{ id: 1 }] }],
    ['null', null],
  ])('maps a response with %s to invalid-response', async (_title, body) => {
    fetchMock.mockResolvedValue(jsonResponse(body));

    await expect(load()).rejects.toMatchObject({ kind: 'invalid-response' });
  });
});

describe('fetchCharacters: cancellation', () => {
  it('rethrows the original abort error when fetch is aborted', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Aborted', 'AbortError');
    fetchMock.mockImplementation(() => {
      controller.abort();
      return Promise.reject(abortError);
    });

    await expect(fetchCharacters(1, '', controller.signal)).rejects.toBe(abortError);
  });

  it('rethrows the original abort error when reading the body is aborted', async () => {
    const controller = new AbortController();
    const abortError = new DOMException('Aborted', 'AbortError');
    fetchMock.mockResolvedValue(
      responseWithBody(() => {
        controller.abort();
        return Promise.reject(abortError);
      }),
    );

    await expect(fetchCharacters(1, '', controller.signal)).rejects.toBe(abortError);
  });

  it('throws an abort error instead of data when the signal is aborted after json() resolved', async () => {
    const controller = new AbortController();
    fetchMock.mockResolvedValue(
      responseWithBody(() => {
        controller.abort();
        return Promise.resolve(validBody);
      }),
    );

    const result = fetchCharacters(1, '', controller.signal);

    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    await expect(result).rejects.not.toBeInstanceOf(ApiError);
  });
});

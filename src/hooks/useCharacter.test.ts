import { renderHook, waitFor } from '@testing-library/react';
import { fetchCharacter } from '../api/characters';
import type { CharacterProfile } from '../types/character';
import { useCharacter } from './useCharacter';

vi.mock('../api/characters');

const fetchMock = vi.mocked(fetchCharacter);

function makeProfile(id: number): CharacterProfile {
  return {
    id,
    name: `Character ${id}`,
    status: 'Alive',
    species: 'Human',
    image: `${id}.png`,
    gender: 'Male',
    origin: { name: 'Earth' },
    location: { name: 'Earth' },
  };
}

function renderCharacter(id: number) {
  return renderHook((props) => useCharacter(props.id), { initialProps: { id } });
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe('useCharacter', () => {
  it('requests the character by id with a signal and ends in success', async () => {
    fetchMock.mockResolvedValue(makeProfile(7));

    const { result } = renderCharacter(7);

    expect(result.current.state).toEqual({ status: 'loading' });
    expect(fetchMock).toHaveBeenCalledWith(7, expect.any(AbortSignal));
    await waitFor(() => {
      expect(result.current.state).toEqual({ status: 'success', data: makeProfile(7) });
    });
  });

  it('shows loading, not the old character, when the id changes', async () => {
    fetchMock.mockResolvedValueOnce(makeProfile(1)).mockReturnValueOnce(new Promise(() => {}));
    const { result, rerender } = renderCharacter(1);
    await waitFor(() => {
      expect(result.current.state.status).toBe('success');
    });

    rerender({ id: 2 });

    expect(result.current.state).toEqual({ status: 'loading' });
    expect(fetchMock).toHaveBeenLastCalledWith(2, expect.any(AbortSignal));
  });
});

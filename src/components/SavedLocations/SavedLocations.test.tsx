import { render, screen, within } from '@testing-library/react';
import type { SavedLocation, SavedLocationsActions } from '../../types/weather';
import { SavedLocations } from './SavedLocations';

const actions: SavedLocationsActions = {
  add: vi.fn(),
  remove: vi.fn(),
  startRefetch: vi.fn(),
  completeRefetch: vi.fn(),
  failRefetch: vi.fn(),
};

function saved(id: string, name: string): SavedLocation {
  return {
    id,
    name,
    latitude: 0,
    longitude: 0,
    units: 'metric',
    weather: { temp: 20, code: 0, fetchedAt: 0 },
    status: 'success',
  };
}

describe('SavedLocations', () => {
  it('says that nothing is saved yet when the list is empty', () => {
    render(<SavedLocations items={[]} actions={actions} />);

    expect(
      screen.getByText('No saved cities yet. Search for a city and save it.'),
    ).toBeInTheDocument();
  });

  it('shows the cities in the order of the list', () => {
    render(
      <SavedLocations items={[saved('1', 'Berlin'), saved('2', 'Paris')]} actions={actions} />,
    );

    const names = screen
      .getAllByRole('listitem')
      .map((item) => within(item).getByRole('heading').textContent);
    expect(names).toStrictEqual(['Berlin', 'Paris']);
  });
});

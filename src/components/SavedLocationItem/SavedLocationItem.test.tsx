import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { fetchCurrentWeather } from '../../api/weather';
import { deferred } from '../../test/deferred';
import type { SavedLocation, SavedLocationsActions, Status, Weather } from '../../types/weather';
import { SavedLocationItem } from './SavedLocationItem';

vi.mock('../../api/weather', () => ({ fetchCurrentWeather: vi.fn() }));
const forecastMock = vi.mocked(fetchCurrentWeather);

const oldWeather: Weather = { temp: 64, code: 2, fetchedAt: 1_700_000_000_000 };

function makeItem(status: Status, extra: Partial<SavedLocation> = {}): SavedLocation {
  return {
    id: '2988507',
    name: 'Paris',
    latitude: 48.85341,
    longitude: 2.3488,
    units: 'imperial',
    weather: oldWeather,
    status,
    ...extra,
  };
}

const actions: SavedLocationsActions = {
  add: vi.fn(),
  remove: vi.fn(),
  startRefetch: vi.fn(),
  completeRefetch: vi.fn(),
  failRefetch: vi.fn(),
};

function renderItem(item: SavedLocation) {
  render(<SavedLocationItem item={item} actions={actions} />);
  return {
    user: userEvent.setup(),
    refreshButton: screen.getByRole('button', { name: 'Refresh Paris' }),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  forecastMock.mockReturnValue(new Promise(() => {}));
});

describe('SavedLocationItem: display', () => {
  it('keeps the old weather visible while refreshing, with Refresh disabled', () => {
    const { refreshButton } = renderItem(makeItem('loading'));

    expect(screen.getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');
    expect(screen.getByRole('status')).toHaveTextContent('Refreshing…');
    expect(refreshButton).toBeDisabled();
  });

  it('shows the error as an alert under the old weather and lets the user retry', () => {
    const { refreshButton } = renderItem(makeItem('error', { error: 'No connection.' }));

    expect(screen.getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');
    expect(screen.getByRole('alert')).toHaveTextContent('No connection.');
    expect(refreshButton).toBeEnabled();
  });

  it('puts Remove above Refresh, so keyboard focus meets them in the order they are shown', () => {
    renderItem(makeItem('success'));

    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label')),
    ).toStrictEqual(['Remove Paris', 'Refresh Paris']);
  });

  it('shows the city without weather (data restored from storage) with a hint to refresh', () => {
    renderItem(makeItem('idle', { weather: undefined }));

    expect(screen.getByRole('article', { name: 'Paris' })).toHaveTextContent(
      'No weather yet. Use the refresh button to load it.',
    );
  });
});

describe('SavedLocationItem: actions', () => {
  it('asks the list to start a refresh on click and sends no request itself', async () => {
    const { user, refreshButton } = renderItem(makeItem('success'));

    await user.click(refreshButton);

    expect(actions.startRefetch).toHaveBeenCalledExactlyOnceWith('2988507');
    expect(forecastMock).not.toHaveBeenCalled();
  });

  it('reports the refreshed weather for this item when the request succeeds', async () => {
    const request = deferred<Weather>();
    forecastMock.mockReturnValue(request.promise);
    renderItem(makeItem('loading'));
    const freshWeather: Weather = { temp: 66, code: 1, fetchedAt: 1_700_000_600_000 };

    await act(async () => {
      request.resolve(freshWeather);
      await request.promise;
    });

    expect(actions.completeRefetch).toHaveBeenCalledExactlyOnceWith(
      '2988507',
      'imperial',
      freshWeather,
    );
  });

  it('asks the list to remove the item on click', async () => {
    const { user } = renderItem(makeItem('success'));

    await user.click(screen.getByRole('button', { name: 'Remove Paris' }));

    expect(actions.remove).toHaveBeenCalledExactlyOnceWith('2988507');
  });
});

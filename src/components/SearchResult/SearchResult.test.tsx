import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SearchState } from '../../types/search';
import type { NewSavedLocation } from '../../types/weather';
import { SearchResult } from './SearchResult';

const paris: NewSavedLocation = Object.freeze({
  id: '2988507',
  name: 'Paris',
  latitude: 48.85341,
  longitude: 2.3488,
  units: 'imperial',
  weather: { temp: 64, code: 2, fetchedAt: 1_700_000_000_000 },
});

const onSave = vi.fn();

function renderResult(state: SearchState, isSaved = false) {
  render(<SearchResult state={state} isSaved={isSaved} onSave={onSave} />);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SearchResult: status', () => {
  it('shows nothing before the first search', () => {
    renderResult({ status: 'idle' });

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('names the city being searched while loading', () => {
    renderResult({ status: 'loading', query: 'Berlin' });

    expect(screen.getByRole('status')).toHaveTextContent('Searching for “Berlin”…');
  });

  it('reports "not found" as information, not as an error', () => {
    renderResult({ status: 'notFound', query: 'Atlantis' });

    expect(screen.getByRole('status')).toHaveTextContent('No city found for “Atlantis”.');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows an error as an alert', () => {
    renderResult({ status: 'error', error: 'No connection.' });

    expect(screen.getByRole('alert')).toHaveTextContent('No connection.');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});

describe('SearchResult: found city', () => {
  it('shows the found city with its weather and saves exactly that result', async () => {
    const user = userEvent.setup();
    renderResult({ status: 'success', data: paris });

    expect(screen.getByRole('article', { name: 'Paris' })).toHaveTextContent('64°F');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSave).toHaveBeenCalledExactlyOnceWith(paris);
  });

  it('shows an already saved city with an unavailable "Saved" button that saves nothing', async () => {
    const user = userEvent.setup();
    renderResult({ status: 'success', data: paris }, true);

    const savedButton = screen.getByRole('button', { name: 'Saved' });
    expect(savedButton).toHaveAttribute('aria-disabled', 'true');
    await user.click(savedButton);

    expect(onSave).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });
});

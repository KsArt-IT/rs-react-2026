import { render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useProductsStore } from './store/productsStore';

const product = { id: 1, title: 'Backpack', price: 109.95, image: 'https://example.com/1.png' };

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => Promise.resolve(Response.json([product])));
  vi.stubGlobal('fetch', fetchMock);
  useProductsStore.setState(useProductsStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('loads products on start and shows them', async () => {
    render(<App />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading…');

    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
  });

  it('sends one request in StrictMode', async () => {
    render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    await screen.findByRole('heading', { name: 'Backpack' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

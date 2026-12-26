import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useCartStore } from './store/cartStore';
import { useProductsStore } from './store/productsStore';

const product = { id: 1, title: 'Backpack', price: 109.95, image: 'https://example.com/1.png' };

const fetchMock = vi.fn<typeof fetch>();

const renderApp = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(() => Promise.resolve(Response.json([product])));
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  useProductsStore.setState(useProductsStore.getInitialState(), true);
  useCartStore.setState(useCartStore.getInitialState(), true);
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('loads products on start and shows them', async () => {
    renderApp();
    expect(screen.getByText('Loading…')).toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
  });

  it('updates the cart summary when a product is added', async () => {
    const user = userEvent.setup();
    renderApp();
    const button = await screen.findByRole('button', { name: 'Add to cart: Backpack' });
    await user.click(button);
    await user.click(button);

    expect(screen.getByText('Items: 2')).toBeInTheDocument();
    expect(screen.getByText('Total: $219.90')).toBeInTheDocument();
  });

  it('switches the theme of the page', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('checkbox', { name: 'Dark theme' }));

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('sends one request in StrictMode', async () => {
    render(
      <StrictMode>
        <MemoryRouter>
          <App />
        </MemoryRouter>
      </StrictMode>,
    );
    await screen.findByRole('heading', { name: 'Backpack' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('App navigation', () => {
  it('keeps the cart summary and does not reload products', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(await screen.findByRole('button', { name: 'Add to cart: Backpack' }));
    await user.click(screen.getByRole('link', { name: 'Cart' }));

    expect(screen.getByRole('heading', { name: 'Cart' })).toBeInTheDocument();
    expect(screen.getByText('Backpack: 1 × $109.95')).toBeInTheDocument();
    expect(screen.getByText('Items: 1')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Products' }));

    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();
    expect(screen.getByText('Items: 1')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shows a not found page for an unknown address', async () => {
    renderApp('/unknown');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to products' })).toHaveAttribute('href', '/');
  });
});

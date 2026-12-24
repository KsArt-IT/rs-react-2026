import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Profiler } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import { useProductsStore } from '../../store/productsStore';
import { ProductList } from './ProductList';

const products = [
  { id: 1, title: 'Backpack', price: 109.95, image: 'https://example.com/1.png' },
  { id: 2, title: 'T-Shirt', price: 22.3, image: 'https://example.com/2.png' },
];

beforeEach(() => {
  useProductsStore.setState(useProductsStore.getInitialState(), true);
  useCartStore.setState(useCartStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ProductList', () => {
  it.each(['idle', 'loading'] as const)('shows the loading message when %s', (status) => {
    useProductsStore.setState({ status });
    render(<ProductList />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('shows a card for every product', () => {
    useProductsStore.setState({ products, status: 'success' });
    render(<ProductList />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'T-Shirt' })).toBeInTheDocument();
  });

  it('shows a message when there are no products', () => {
    useProductsStore.setState({ products: [], status: 'success' });
    render(<ProductList />);

    expect(screen.getByText('No products')).toBeInTheDocument();
  });

  it('shows an error with a retry button', () => {
    useProductsStore.setState({ status: 'error' });
    render(<ProductList />);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('loads products on retry', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(Response.json(products)));
    useProductsStore.setState({ status: 'error' });
    render(<ProductList />);
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('ProductList subscriptions', () => {
  it('does not re-render when a product is added to the cart', async () => {
    const user = userEvent.setup();
    const onRender = vi.fn();
    useProductsStore.setState({ products, status: 'success' });
    render(
      <Profiler id="list" onRender={onRender}>
        <ProductList />
      </Profiler>,
    );
    onRender.mockClear();
    await user.click(screen.getByRole('button', { name: 'Add to cart: Backpack' }));

    expect(useCartStore.getState().items).toHaveLength(1);
    expect(onRender).not.toHaveBeenCalled();
  });
});

import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import { useProductsStore } from '../../store/productsStore';
import { CartSummary } from './CartSummary';

const products = [
  { id: 1, title: 'Backpack', price: 109.95, image: 'https://example.com/1.png' },
  { id: 2, title: 'T-Shirt', price: 22.3, image: 'https://example.com/2.png' },
];

const addToCart = (...productIds: number[]) => {
  for (const productId of productIds) {
    useCartStore.getState().addItem(productId);
  }
};

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
  useProductsStore.setState(useProductsStore.getInitialState(), true);
});

describe('CartSummary with loaded products', () => {
  beforeEach(() => {
    useProductsStore.setState({ products, status: 'success' });
  });

  it('shows that the cart is empty', () => {
    render(<CartSummary />);

    expect(screen.getByRole('region', { name: 'Cart summary' })).toHaveTextContent('Cart is empty');
  });

  it('shows that the cart is empty when all its products are missing', () => {
    addToCart(99);
    render(<CartSummary />);

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });

  it('shows the number of units and the total', () => {
    addToCart(1, 1, 2);
    render(<CartSummary />);

    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Total: $242.20')).toBeInTheDocument();
  });
});

describe('CartSummary status', () => {
  // Screen readers announce changes only inside an element that stays on the page.
  it('updates the same status element when the cart becomes empty', () => {
    useProductsStore.setState({ products, status: 'success' });
    addToCart(1);
    render(<CartSummary />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Items: 1');
    act(() => useCartStore.getState().removeItem(1));

    expect(status).toBeInTheDocument();
    expect(status).toHaveTextContent('Cart is empty');
  });
});

describe('CartSummary without loaded products', () => {
  it('shows that the cart is empty while products are loading', () => {
    useProductsStore.setState({ status: 'loading' });
    render(<CartSummary />);

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });

  it.each([
    ['idle', 'Total: Loading…'],
    ['loading', 'Total: Loading…'],
    ['error', 'Total: unavailable'],
  ] as const)('shows the number of units but no total when %s', (status, totalText) => {
    addToCart(1, 1, 2);
    useProductsStore.setState({ status });
    render(<CartSummary />);

    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText(totalText)).toBeInTheDocument();
  });
});

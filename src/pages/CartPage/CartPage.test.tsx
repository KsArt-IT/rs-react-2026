import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import { useProductsStore } from '../../store/productsStore';
import { CartPage } from './CartPage';

const products = [
  { id: 1, title: 'Backpack', price: 109.95, image: 'https://example.com/1.png' },
  { id: 2, title: 'T-Shirt', price: 22.3, image: 'https://example.com/2.png' },
];

const addToCart = (...productIds: number[]) => {
  for (const productId of productIds) {
    useCartStore.getState().addItem(productId);
  }
};

const renderCartPage = () =>
  render(
    <MemoryRouter>
      <CartPage />
    </MemoryRouter>,
  );

const clickButton = async (name: string) => {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name }));
};

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
  useProductsStore.setState(useProductsStore.getInitialState(), true);
});

describe('CartPage lines', () => {
  beforeEach(() => {
    useProductsStore.setState({ products, status: 'success' });
  });

  it('shows a line for every product in the cart', () => {
    addToCart(1, 1, 2);
    renderCartPage();

    expect(screen.getByText('Backpack: 2 × $109.95')).toBeInTheDocument();
    expect(screen.getByText('T-Shirt: 1 × $22.30')).toBeInTheDocument();
  });

  it('shows that the cart is empty when all its products are missing', () => {
    addToCart(99);
    renderCartPage();

    expect(screen.getByText(/Your cart is empty/u)).toBeInTheDocument();
  });
});

describe('CartPage controls', () => {
  beforeEach(() => {
    useProductsStore.setState({ products, status: 'success' });
  });

  it('increases the quantity of the chosen product only', async () => {
    addToCart(1, 2);
    renderCartPage();
    await clickButton('Increase quantity: Backpack');

    expect(screen.getByText('Backpack: 2 × $109.95')).toBeInTheDocument();
    expect(screen.getByText('T-Shirt: 1 × $22.30')).toBeInTheDocument();
  });

  it('decreases the quantity', async () => {
    addToCart(1, 1);
    renderCartPage();
    await clickButton('Decrease quantity: Backpack');

    expect(screen.getByText('Backpack: 1 × $109.95')).toBeInTheDocument();
  });

  it('removes a product when its quantity is decreased from 1', async () => {
    addToCart(1, 2);
    renderCartPage();
    await clickButton('Decrease quantity: Backpack');

    expect(screen.queryByText(/Backpack/u)).not.toBeInTheDocument();
    expect(screen.getByText('T-Shirt: 1 × $22.30')).toBeInTheDocument();
  });

  it('removes all units of a product at once', async () => {
    addToCart(1, 1, 2);
    renderCartPage();
    await clickButton('Remove: Backpack');

    expect(screen.queryByText(/Backpack/u)).not.toBeInTheDocument();
    expect(screen.getByText('T-Shirt: 1 × $22.30')).toBeInTheDocument();
  });
});

describe('CartPage without loaded products', () => {
  it('shows an empty cart before products are loaded', () => {
    renderCartPage();

    expect(screen.getByText(/Your cart is empty/u)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Choose products' })).toHaveAttribute('href', '/');
  });

  it.each(['idle', 'loading'] as const)('shows the loading message when %s', (status) => {
    addToCart(1);
    useProductsStore.setState({ status });
    renderCartPage();

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });

  it('shows an error when products fail to load', () => {
    addToCart(1);
    useProductsStore.setState({ status: 'error' });
    renderCartPage();

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to load products');
  });
});

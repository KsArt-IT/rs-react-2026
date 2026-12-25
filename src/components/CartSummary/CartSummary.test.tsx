import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

const clickButton = async (name: string) => {
  const user = userEvent.setup();
  await user.click(screen.getByRole('button', { name }));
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

    expect(screen.getByRole('region', { name: 'Cart' })).toHaveTextContent('Cart is empty');
  });

  it('shows that the cart is empty when all its products are missing', () => {
    addToCart(99);
    render(<CartSummary />);

    expect(screen.getByText('Cart is empty')).toBeInTheDocument();
  });

  it('shows cart lines, the number of units and the total', () => {
    addToCart(1, 1, 2);
    render(<CartSummary />);

    expect(screen.getByText('Backpack: 2 × $109.95')).toBeInTheDocument();
    expect(screen.getByText('T-Shirt: 1 × $22.30')).toBeInTheDocument();
    expect(screen.getByText('Items: 3')).toBeInTheDocument();
    expect(screen.getByText('Total: $242.20')).toBeInTheDocument();
  });

  it('leaves out a product that is missing from the list', () => {
    addToCart(1, 99);
    render(<CartSummary />);

    expect(screen.getByText('Items: 1')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});

describe('CartSummary controls', () => {
  beforeEach(() => {
    useProductsStore.setState({ products, status: 'success' });
  });

  it('increases the quantity of the chosen product only', async () => {
    addToCart(1, 2);
    render(<CartSummary />);
    await clickButton('Increase quantity: Backpack');

    expect(screen.getByText('Backpack: 2 × $109.95')).toBeInTheDocument();
    expect(screen.getByText('T-Shirt: 1 × $22.30')).toBeInTheDocument();
    expect(screen.getByText('Total: $242.20')).toBeInTheDocument();
  });

  it('decreases the quantity', async () => {
    addToCart(1, 1);
    render(<CartSummary />);
    await clickButton('Decrease quantity: Backpack');

    expect(screen.getByText('Backpack: 1 × $109.95')).toBeInTheDocument();
  });

  it('removes a product when its quantity is decreased from 1', async () => {
    addToCart(1, 2);
    render(<CartSummary />);
    await clickButton('Decrease quantity: Backpack');

    expect(screen.queryByText(/Backpack/u)).not.toBeInTheDocument();
    expect(screen.getByText('T-Shirt: 1 × $22.30')).toBeInTheDocument();
  });

  it('removes all units of a product at once', async () => {
    addToCart(1, 1, 2);
    render(<CartSummary />);
    await clickButton('Remove: Backpack');

    expect(screen.queryByText(/Backpack/u)).not.toBeInTheDocument();
    expect(screen.getByText('Items: 1')).toBeInTheDocument();
  });
});

describe('CartSummary status', () => {
  it('updates the same status element when the cart becomes empty', async () => {
    useProductsStore.setState({ products, status: 'success' });
    addToCart(1);
    render(<CartSummary />);
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Items: 1');
    await clickButton('Remove: Backpack');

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

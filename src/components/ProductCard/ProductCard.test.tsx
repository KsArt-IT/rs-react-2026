import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import { ProductCard } from './ProductCard';

const product = { id: 7, title: 'Backpack', price: 109.95, image: 'https://example.com/7.png' };

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
});

describe('ProductCard', () => {
  it('shows the image, title and formatted price', () => {
    render(<ProductCard product={product} />);

    expect(screen.getByRole('presentation')).toHaveAttribute('src', product.image);
    expect(screen.getByRole('heading', { name: 'Backpack' })).toBeInTheDocument();
    expect(screen.getByText('$109.95')).toBeInTheDocument();
  });

  it('adds its product to the cart on click', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={product} />);
    await user.click(screen.getByRole('button', { name: 'Add to cart: Backpack' }));

    expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 1 }]);
  });
});

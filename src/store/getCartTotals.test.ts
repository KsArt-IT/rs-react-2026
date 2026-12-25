import { describe, expect, it } from 'vitest';
import { getCartTotals } from './getCartTotals';

const createProduct = (id: number, price: number) => ({
  id,
  title: `Product ${id}`,
  price,
  image: `https://example.com/${id}.png`,
});

const backpack = createProduct(1, 100);
const shirt = createProduct(2, 20);
const emptyTotals = { lines: [], quantity: 0, total: 0 };

describe('getCartTotals', () => {
  it('returns empty totals for an empty cart', () => {
    expect(getCartTotals([], [backpack, shirt])).toEqual(emptyTotals);
  });

  it('returns lines, quantity and total for several products', () => {
    const items = [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
    ];

    expect(getCartTotals(items, [backpack, shirt])).toEqual({
      lines: [
        { product: backpack, quantity: 2 },
        { product: shirt, quantity: 3 },
      ],
      quantity: 5,
      total: 260,
    });
  });

  it('leaves out an item whose product is not in the list', () => {
    const items = [
      { productId: 99, quantity: 4 },
      { productId: 2, quantity: 1 },
    ];

    expect(getCartTotals(items, [backpack, shirt])).toEqual({
      lines: [{ product: shirt, quantity: 1 }],
      quantity: 1,
      total: 20,
    });
  });

  it('returns empty totals when the product list is empty', () => {
    expect(getCartTotals([{ productId: 1, quantity: 2 }], [])).toEqual(emptyTotals);
  });

  it('sums fractional prices', () => {
    const items = [
      { productId: 1, quantity: 1 },
      { productId: 2, quantity: 1 },
    ];
    const { total } = getCartTotals(items, [createProduct(1, 0.1), createProduct(2, 0.2)]);

    expect(total).toBeCloseTo(0.3);
  });
});

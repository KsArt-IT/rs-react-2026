import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './cartStore';

const getItems = () => useCartStore.getState().items;

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
});

describe('cartStore addItem', () => {
  it('adds a new product with quantity 1', () => {
    useCartStore.getState().addItem(1);

    expect(getItems()).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it('increases the quantity by 1 when the product is already in the cart', () => {
    const { addItem } = useCartStore.getState();
    addItem(1);
    addItem(2);
    addItem(1);

    expect(getItems()).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ]);
  });

  it('does not mutate the previous items', () => {
    const { addItem } = useCartStore.getState();
    addItem(1);
    const previousItems = getItems();
    addItem(1);

    expect(previousItems).toEqual([{ productId: 1, quantity: 1 }]);
    expect(getItems()).not.toBe(previousItems);
  });
});

describe('cartStore removeItem', () => {
  it('removes only the given product', () => {
    const { addItem, removeItem } = useCartStore.getState();
    addItem(1);
    addItem(2);
    removeItem(1);

    expect(getItems()).toEqual([{ productId: 2, quantity: 1 }]);
  });

  it('does not mutate the previous items', () => {
    const { addItem, removeItem } = useCartStore.getState();
    addItem(1);
    const previousItems = getItems();
    removeItem(1);

    expect(previousItems).toEqual([{ productId: 1, quantity: 1 }]);
  });
});

describe('cartStore changeQuantity', () => {
  it('sets the quantity of the given product only', () => {
    const { addItem, changeQuantity } = useCartStore.getState();
    addItem(1);
    addItem(2);
    changeQuantity(1, 5);

    expect(getItems()).toEqual([
      { productId: 1, quantity: 5 },
      { productId: 2, quantity: 1 },
    ]);
  });

  it('keeps the same reference for other items', () => {
    const { addItem, changeQuantity } = useCartStore.getState();
    addItem(1);
    addItem(2);
    const otherItem = getItems()[1];
    changeQuantity(1, 5);

    expect(getItems()[1]).toBe(otherItem);
  });

  it('does not mutate the previous items', () => {
    const { addItem, changeQuantity } = useCartStore.getState();
    addItem(1);
    const previousItems = getItems();
    changeQuantity(1, 5);

    expect(previousItems).toEqual([{ productId: 1, quantity: 1 }]);
  });

  it.each([0, -1])('removes only the given product when the quantity is %i', (quantity) => {
    const { addItem, changeQuantity } = useCartStore.getState();
    addItem(1);
    addItem(2);
    changeQuantity(1, quantity);

    expect(getItems()).toEqual([{ productId: 2, quantity: 1 }]);
  });

  it('ignores a product that is not in the cart', () => {
    useCartStore.getState().changeQuantity(1, 3);

    expect(getItems()).toEqual([]);
  });
});

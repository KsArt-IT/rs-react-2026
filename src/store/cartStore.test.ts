import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './cartStore';

const getItems = () => useCartStore.getState().items;

beforeEach(() => {
  useCartStore.setState(useCartStore.getInitialState(), true);
  localStorage.clear();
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

const STORAGE_KEY = 'rs-mini-shop-cart';
const readSavedState = (): unknown => JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').state;

const reloadWith = async (saved: string) => {
  localStorage.setItem(STORAGE_KEY, saved);
  await useCartStore.persist.rehydrate();
};
const reloadWithState = (state: unknown) => reloadWith(JSON.stringify({ state, version: 0 }));

describe('cartStore saving', () => {
  it('saves items after a change', () => {
    useCartStore.getState().addItem(1);

    expect(readSavedState()).toEqual({ items: [{ productId: 1, quantity: 1 }] });
  });

  it('does not save fields other than items', () => {
    const stateWithExtraField = { items: [], isOpen: true };
    useCartStore.setState(stateWithExtraField);

    expect(readSavedState()).toEqual({ items: [] });
  });
});

describe('cartStore restoring', () => {
  it('restores all saved items', async () => {
    const items = [
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 1 },
    ];
    await reloadWithState({ items });

    expect(getItems()).toEqual(items);
  });

  it('can change the cart after restoring', async () => {
    await reloadWithState({ items: [{ productId: 1, quantity: 2 }] });
    useCartStore.getState().addItem(1);

    expect(getItems()).toEqual([{ productId: 1, quantity: 3 }]);
  });

  it.each([
    ['is not JSON', '{oops'],
    ['has null items', '{"state":{"items":null},"version":0}'],
  ])('starts with an empty cart when saved data %s', async (_, saved) => {
    await reloadWith(saved);

    expect(getItems()).toEqual([]);
  });

  it.each([
    ['is null', null],
    ['has a string productId', { productId: '1', quantity: 1 }],
    ['has a string quantity', { productId: 1, quantity: '2' }],
    ['has a zero quantity', { productId: 1, quantity: 0 }],
    ['has a negative quantity', { productId: 1, quantity: -3 }],
    ['has a fractional quantity', { productId: 1, quantity: 1.5 }],
  ])('drops a saved item that %s and keeps the others', async (_, brokenItem) => {
    const validItem = { productId: 2, quantity: 4 };
    await reloadWithState({ items: [brokenItem, validItem] });

    expect(getItems()).toEqual([validItem]);
  });
});

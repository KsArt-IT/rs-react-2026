import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const STORAGE_KEY = 'rs-mini-shop-cart';

export interface CartItem {
  productId: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (productId: number) => void;
  removeItem: (productId: number) => void;
  changeQuantity: (productId: number, quantity: number) => void;
}

function isCartItem(value: unknown): value is CartItem {
  return (
    typeof value === 'object' &&
    value !== null &&
    'productId' in value &&
    typeof value.productId === 'number' &&
    'quantity' in value &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
}

function getSavedItems(persisted: unknown): CartItem[] {
  if (
    typeof persisted !== 'object' ||
    persisted === null ||
    !('items' in persisted) ||
    !Array.isArray(persisted.items)
  ) {
    return [];
  }

  return persisted.items.filter((item) => isCartItem(item));
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      addItem: (productId) =>
        set((state) => {
          const isInCart = state.items.some((item) => item.productId === productId);

          if (!isInCart) {
            return { items: [...state.items, { productId, quantity: 1 }] };
          }

          return {
            items: state.items.map((item) =>
              item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item,
            ),
          };
        }),

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      changeQuantity: (productId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((item) => item.productId !== productId)
              : state.items.map((item) =>
                  item.productId === productId ? { ...item, quantity } : item,
                ),
        })),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({ items: state.items }),
      merge: (persisted, current) => ({ ...current, items: getSavedItems(persisted) }),
    },
  ),
);

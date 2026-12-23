import { create } from 'zustand';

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

export const useCartStore = create<CartState>()((set) => ({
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
}));

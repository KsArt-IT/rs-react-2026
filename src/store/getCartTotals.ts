import type { CartItem } from './cartStore';
import type { Product } from './productsStore';

export interface CartLine {
  product: Product;
  quantity: number;
}

interface CartTotals {
  lines: CartLine[];
  quantity: number;
  total: number;
}

export function getCartTotals(
  items: readonly CartItem[],
  products: readonly Product[],
): CartTotals {
  const lines: CartLine[] = [];
  let quantity = 0;
  let total = 0;

  for (const item of items) {
    const product = products.find(({ id }) => id === item.productId);

    if (product) {
      lines.push({ product, quantity: item.quantity });
      quantity += item.quantity;
      total += product.price * item.quantity;
    }
  }

  return { lines, quantity, total };
}

import { useCartStore } from '../../store/cartStore';
import { getCartTotals } from '../../store/getCartTotals';
import { useProductsStore } from '../../store/productsStore';
import { formatPrice } from '../../utils/formatPrice';
import { CartRow } from '../CartRow/CartRow';

export function CartSummary() {
  const items = useCartStore((state) => state.items);
  const products = useProductsStore((state) => state.products);
  const status = useProductsStore((state) => state.status);

  const { lines, quantity, total } = getCartTotals(items, products);

  const isLoaded = status === 'success';
  const count = isLoaded ? quantity : items.reduce((sum, item) => sum + item.quantity, 0);
  const pendingTotal = status === 'error' ? 'unavailable' : 'Loading…';

  return (
    <section aria-labelledby="cart-heading">
      <h2 id="cart-heading">Cart</h2>
      <output>{count === 0 ? 'Cart is empty' : `Items: ${count}`}</output>
      {count > 0 && (
        <>
          {isLoaded && (
            <ul>
              {lines.map((line) => (
                <li key={line.product.id}>
                  <CartRow line={line} />
                </li>
              ))}
            </ul>
          )}
          <p>Total: {isLoaded ? formatPrice(total) : pendingTotal}</p>
        </>
      )}
    </section>
  );
}

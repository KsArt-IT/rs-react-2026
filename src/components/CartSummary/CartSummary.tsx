import { useCartStore } from '../../store/cartStore';
import { getCartTotals } from '../../store/getCartTotals';
import { useProductsStore } from '../../store/productsStore';
import { formatPrice } from '../../utils/formatPrice';
import styles from './CartSummary.module.css';

export function CartSummary() {
  const items = useCartStore((state) => state.items);
  const products = useProductsStore((state) => state.products);
  const status = useProductsStore((state) => state.status);

  const { quantity, total } = getCartTotals(items, products);

  const isLoaded = status === 'success';
  const count = isLoaded ? quantity : items.reduce((sum, item) => sum + item.quantity, 0);
  const pendingTotal = status === 'error' ? 'unavailable' : 'Loading…';

  return (
    <section aria-label="Cart summary" className={styles.summary}>
      <output>{count === 0 ? 'Cart is empty' : `Items: ${count}`}</output>
      {count > 0 && (
        <p className={styles.total}>Total: {isLoaded ? formatPrice(total) : pendingTotal}</p>
      )}
    </section>
  );
}

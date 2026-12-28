import { useCartStore } from '../../store/cartStore';
import type { CartLine } from '../../store/getCartTotals';
import { formatPrice } from '../../utils/formatPrice';
import styles from './CartRow.module.css';

interface CartRowProps {
  line: CartLine;
}

export function CartRow({ line: { product, quantity } }: CartRowProps) {
  const changeQuantity = useCartStore((state) => state.changeQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  return (
    <div className={styles.row}>
      <p className={styles.text}>
        {product.title}: {quantity} × {formatPrice(product.price)}
      </p>
      <div className={styles.buttons}>
        <button
          type="button"
          aria-label={`Decrease quantity: ${product.title}`}
          onClick={() => changeQuantity(product.id, quantity - 1)}
        >
          −
        </button>
        <button
          type="button"
          aria-label={`Increase quantity: ${product.title}`}
          onClick={() => changeQuantity(product.id, quantity + 1)}
        >
          +
        </button>
        <button
          type="button"
          aria-label={`Remove: ${product.title}`}
          onClick={() => removeItem(product.id)}
        >
          Remove
        </button>
      </div>
    </div>
  );
}

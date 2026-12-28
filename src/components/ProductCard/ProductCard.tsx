import { useCartStore } from '../../store/cartStore';
import type { Product } from '../../store/productsStore';
import { formatPrice } from '../../utils/formatPrice';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <article className={styles.card}>
      <img className={styles.image} src={product.image} alt="" loading="lazy" />
      <h3 className={styles.title}>{product.title}</h3>
      <p className={styles.price}>{formatPrice(product.price)}</p>
      <button
        type="button"
        className={styles.button}
        aria-label={`Add to cart: ${product.title}`}
        onClick={() => addItem(product.id)}
      >
        Add to cart
      </button>
    </article>
  );
}

import { useCartStore } from '../../store/cartStore';
import type { Product } from '../../store/productsStore';
import { formatPrice } from '../../utils/formatPrice';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <article>
      <img src={product.image} alt="" width={120} height={120} loading="lazy" />
      <h3>{product.title}</h3>
      <p>{formatPrice(product.price)}</p>
      <button
        type="button"
        aria-label={`Add to cart: ${product.title}`}
        onClick={() => addItem(product.id)}
      >
        Add to cart
      </button>
    </article>
  );
}

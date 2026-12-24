import { useCartStore } from '../../store/cartStore';
import type { Product } from '../../store/productsStore';

const priceFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <article>
      <img src={product.image} alt="" width={120} height={120} loading="lazy" />
      <h3>{product.title}</h3>
      <p>{priceFormatter.format(product.price)}</p>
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

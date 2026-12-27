import { Link } from 'react-router';
import { CartRow } from '../../components/CartRow/CartRow';
import { ProductsError } from '../../components/ProductsError/ProductsError';
import { useCartStore } from '../../store/cartStore';
import { getCartTotals } from '../../store/getCartTotals';
import { useProductsStore } from '../../store/productsStore';
import styles from './CartPage.module.css';

export function CartPage() {
  return (
    <>
      <h2>Cart</h2>
      <CartContent />
    </>
  );
}

function CartContent() {
  const items = useCartStore((state) => state.items);
  const products = useProductsStore((state) => state.products);
  const status = useProductsStore((state) => state.status);

  const { lines } = getCartTotals(items, products);
  const isLoaded = status === 'success';

  if (items.length === 0 || (isLoaded && lines.length === 0)) {
    return (
      <p>
        Your cart is empty. <Link to="/">Choose products</Link>
      </p>
    );
  }

  if (status === 'error') {
    return <ProductsError />;
  }

  if (!isLoaded) {
    return <output>Loading…</output>;
  }

  return (
    <ul className={styles.list}>
      {lines.map((line) => (
        <li key={line.product.id}>
          <CartRow line={line} />
        </li>
      ))}
    </ul>
  );
}

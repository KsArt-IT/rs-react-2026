import { useProductsStore } from '../../store/productsStore';
import { ProductCard } from '../ProductCard/ProductCard';
import { ProductsError } from '../ProductsError/ProductsError';
import styles from './ProductList.module.css';

export function ProductList() {
  const products = useProductsStore((state) => state.products);
  const status = useProductsStore((state) => state.status);

  if (status === 'error') {
    return <ProductsError />;
  }

  if (status !== 'success') {
    return <output>Loading…</output>;
  }

  if (products.length === 0) {
    return <p>No products</p>;
  }

  return (
    <ul className={styles.list}>
      {products.map((product) => (
        <li key={product.id} className={styles.item}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

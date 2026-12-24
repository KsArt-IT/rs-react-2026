import { useProductsStore } from '../../store/productsStore';
import { ProductCard } from '../ProductCard/ProductCard';

export function ProductList() {
  const products = useProductsStore((state) => state.products);
  const status = useProductsStore((state) => state.status);
  const loadProducts = useProductsStore((state) => state.loadProducts);

  if (status === 'error') {
    return (
      <div role="alert">
        <p>Failed to load products</p>
        <button type="button" onClick={loadProducts}>
          Retry
        </button>
      </div>
    );
  }

  if (status !== 'success') {
    return <output>Loading…</output>;
  }

  if (products.length === 0) {
    return <p>No products</p>;
  }

  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

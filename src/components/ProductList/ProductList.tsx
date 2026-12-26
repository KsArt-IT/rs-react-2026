import { useProductsStore } from '../../store/productsStore';
import { ProductCard } from '../ProductCard/ProductCard';
import { ProductsError } from '../ProductsError/ProductsError';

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
    <ul>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

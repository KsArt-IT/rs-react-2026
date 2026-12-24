import { useEffect } from 'react';
import { ProductList } from './components/ProductList/ProductList';
import { useProductsStore } from './store/productsStore';

export function App() {
  const loadProducts = useProductsStore((state) => state.loadProducts);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <main>
      <h1>Mini-shop</h1>
      <h2>Products</h2>
      <ProductList />
    </main>
  );
}

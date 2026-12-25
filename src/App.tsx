import { useEffect } from 'react';
import { CartSummary } from './components/CartSummary/CartSummary';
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
      <CartSummary />
      <h2>Products</h2>
      <ProductList />
    </main>
  );
}

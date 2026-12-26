import { useEffect } from 'react';
import { CartSummary } from './components/CartSummary/CartSummary';
import { ProductList } from './components/ProductList/ProductList';
import { ThemeToggle } from './components/ThemeToggle/ThemeToggle';
import { useProductsStore } from './store/productsStore';
import { ThemeProvider } from './theme/ThemeProvider';

export function App() {
  const loadProducts = useProductsStore((state) => state.loadProducts);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <ThemeProvider>
      <header>
        <h1>Mini-shop</h1>
        <ThemeToggle />
      </header>
      <main>
        <CartSummary />
        <h2>Products</h2>
        <ProductList />
      </main>
    </ThemeProvider>
  );
}

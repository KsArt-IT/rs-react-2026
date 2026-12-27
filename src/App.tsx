import { useEffect } from 'react';
import { Route, Routes } from 'react-router';
import { CartSummary } from './components/CartSummary/CartSummary';
import { Navigation } from './components/Navigation/Navigation';
import { ThemeToggle } from './components/ThemeToggle/ThemeToggle';
import { CartPage } from './pages/CartPage/CartPage';
import { NotFoundPage } from './pages/NotFoundPage/NotFoundPage';
import { ProductsPage } from './pages/ProductsPage/ProductsPage';
import { useProductsStore } from './store/productsStore';
import { ThemeProvider } from './theme/ThemeProvider';
import styles from './App.module.css';

export function App() {
  const loadProducts = useProductsStore((state) => state.loadProducts);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <ThemeProvider>
      <header className={styles.header}>
        <h1 className={styles.title}>Mini-shop</h1>
        <ThemeToggle />
        <Navigation />
        <CartSummary />
      </header>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </ThemeProvider>
  );
}

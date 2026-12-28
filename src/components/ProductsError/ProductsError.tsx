import { useProductsStore } from '../../store/productsStore';

export function ProductsError() {
  const loadProducts = useProductsStore((state) => state.loadProducts);

  return (
    <div role="alert">
      <p>Failed to load products</p>
      <button type="button" onClick={loadProducts}>
        Retry
      </button>
    </div>
  );
}

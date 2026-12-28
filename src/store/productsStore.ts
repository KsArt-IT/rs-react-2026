import { create } from 'zustand';

const PRODUCTS_URL = 'https://fakestoreapi.com/products';

export interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
}

type ProductsStatus = 'idle' | 'loading' | 'success' | 'error';

interface ProductsState {
  products: Product[];
  status: ProductsStatus;
  loadProducts: () => Promise<void>;
}

function isProduct(value: unknown): value is Product {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'image' in value &&
    typeof value.image === 'string'
  );
}

async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL);

  if (!response.ok) {
    throw new Error(`Failed to load products: ${response.status}`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new TypeError('Unexpected products response');
  }

  const products: Product[] = data
    .filter((item) => isProduct(item))
    .map(({ id, title, price, image }) => ({ id, title, price, image }));

  if (data.length > 0 && products.length === 0) {
    throw new TypeError('No valid products in the response');
  }

  return products;
}

export const useProductsStore = create<ProductsState>()((set, get) => ({
  products: [],
  status: 'idle',

  loadProducts: async () => {
    if (get().status === 'loading') {
      return;
    }

    set({ status: 'loading' });

    try {
      const products = await fetchProducts();
      set({ products, status: 'success' });
    } catch {
      set({ status: 'error' });
    }
  },
}));

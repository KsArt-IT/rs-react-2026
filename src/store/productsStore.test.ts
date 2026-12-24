import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useProductsStore } from './productsStore';

const product = { id: 1, title: 'Backpack', price: 109.95, image: 'https://example.com/1.png' };
const apiProduct = { ...product, description: 'A backpack', category: 'bags' };

const fetchMock = vi.fn<typeof fetch>();
const loadProducts = () => useProductsStore.getState().loadProducts();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  useProductsStore.setState(useProductsStore.getInitialState(), true);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('productsStore loadProducts', () => {
  it('goes from idle through loading to success', async () => {
    fetchMock.mockResolvedValue(Response.json([apiProduct]));
    expect(useProductsStore.getState().status).toBe('idle');

    const loading = loadProducts();
    expect(useProductsStore.getState().status).toBe('loading');

    await loading;
    expect(useProductsStore.getState().status).toBe('success');
    expect(fetchMock).toHaveBeenCalledWith('https://fakestoreapi.com/products');
  });

  it('stores only the fields the app needs', async () => {
    fetchMock.mockResolvedValue(Response.json([apiProduct]));
    await loadProducts();

    expect(useProductsStore.getState().products).toEqual([product]);
  });

  it('treats an empty list as success', async () => {
    fetchMock.mockResolvedValue(Response.json([]));
    await loadProducts();

    expect(useProductsStore.getState()).toMatchObject({ products: [], status: 'success' });
  });

  it.each([
    ['id', '2'],
    ['title', 1],
    ['price', '109.95'],
    ['image', null],
  ])('skips a product with an invalid %s', async (field, value) => {
    const brokenProduct = { ...apiProduct, id: 2, [field]: value };
    fetchMock.mockResolvedValue(Response.json([brokenProduct, apiProduct]));
    await loadProducts();

    expect(useProductsStore.getState()).toMatchObject({ products: [product], status: 'success' });
  });

  it('ignores a repeated call while loading', async () => {
    fetchMock.mockImplementation(() => Promise.resolve(Response.json([apiProduct])));
    await Promise.all([loadProducts(), loadProducts()]);

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('productsStore loadProducts errors', () => {
  it('sets the error status on HTTP 500', async () => {
    fetchMock.mockResolvedValue(Response.json([apiProduct], { status: 500 }));
    await loadProducts();

    expect(useProductsStore.getState().status).toBe('error');
  });

  it('sets the error status when the network fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    await loadProducts();

    expect(useProductsStore.getState().status).toBe('error');
  });

  it('sets the error status when the response is not an array', async () => {
    fetchMock.mockResolvedValue(Response.json({ message: 'oops' }));
    await loadProducts();

    expect(useProductsStore.getState().status).toBe('error');
  });

  it('sets the error status when all products are broken', async () => {
    fetchMock.mockResolvedValue(Response.json([{ id: 1 }, { id: 2 }]));
    await loadProducts();

    expect(useProductsStore.getState().status).toBe('error');
  });

  it('goes from error through loading to success on retry', async () => {
    fetchMock.mockResolvedValueOnce(Response.json(null, { status: 500 }));
    fetchMock.mockResolvedValueOnce(Response.json([apiProduct]));
    await loadProducts();
    expect(useProductsStore.getState().status).toBe('error');

    const retrying = loadProducts();
    expect(useProductsStore.getState().status).toBe('loading');

    await retrying;
    expect(useProductsStore.getState()).toMatchObject({ products: [product], status: 'success' });
  });
});

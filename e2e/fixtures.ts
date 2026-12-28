import { test as base } from '@playwright/test';

const image = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
)}`;

const products = [
  { id: 1, title: 'Backpack', price: 109.95, image },
  { id: 2, title: 'T-Shirt', price: 22.3, image },
];

interface Fixtures {
  productsApi: { requestCount: number };
}

export const test = base.extend<Fixtures>({
  productsApi: [
    async ({ page }, use) => {
      const productsApi = { requestCount: 0 };
      await page.route('https://fakestoreapi.com/products', async (route) => {
        productsApi.requestCount += 1;
        await route.fulfill({ json: products });
      });
      await use(productsApi);
    },
    { auto: true },
  ],
});

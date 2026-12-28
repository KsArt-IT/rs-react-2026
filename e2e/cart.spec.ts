import { expect, type Page } from '@playwright/test';
import { test } from './fixtures';

const addToCart = (page: Page, title: string) =>
  page.getByRole('button', { name: `Add to cart: ${title}` }).click();

const openCart = async (page: Page) => {
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page).toHaveURL('/#/cart');
};

const getSummary = (page: Page) => page.getByRole('region', { name: 'Cart summary' });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('adding products updates the cart summary', async ({ page }) => {
  await expect(getSummary(page)).toContainText('Cart is empty');

  await addToCart(page, 'Backpack');
  await addToCart(page, 'Backpack');
  await addToCart(page, 'T-Shirt');

  await expect(getSummary(page)).toContainText('Items: 3');
  await expect(getSummary(page)).toContainText('Total: $242.20');
});

test('changing the quantity updates the cart and the summary', async ({ page }) => {
  await addToCart(page, 'Backpack');
  await openCart(page);

  await page.getByRole('button', { name: 'Increase quantity: Backpack' }).click();
  await expect(page.getByText('Backpack: 2 × $109.95')).toBeVisible();
  await expect(getSummary(page)).toContainText('Items: 2');
  await expect(getSummary(page)).toContainText('Total: $219.90');

  await page.getByRole('button', { name: 'Decrease quantity: Backpack' }).click();
  await expect(page.getByText('Backpack: 1 × $109.95')).toBeVisible();
  await expect(getSummary(page)).toContainText('Items: 1');
  await expect(getSummary(page)).toContainText('Total: $109.95');
});

test('cart persists across navigation', async ({ page, productsApi }) => {
  await addToCart(page, 'Backpack');
  await openCart(page);

  await expect(page.getByText('Backpack: 1 × $109.95')).toBeVisible();
  await expect(getSummary(page)).toContainText('Items: 1');
  await expect(getSummary(page)).toContainText('Total: $109.95');

  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
  await expect(getSummary(page)).toContainText('Items: 1');

  expect(productsApi.requestCount).toBe(1);
});

test('cart persists after reload', async ({ page }) => {
  await addToCart(page, 'Backpack');
  await openCart(page);
  await page.reload();

  await expect(page.getByText('Backpack: 1 × $109.95')).toBeVisible();
  await expect(getSummary(page)).toContainText('Items: 1');
  await expect(getSummary(page)).toContainText('Total: $109.95');
});

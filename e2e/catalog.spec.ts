import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('starts on page 1, paginates with the URL following, and Back returns', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();

  await page.getByRole('link', { name: 'Next' }).click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeHidden();

  await page.goBack();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});

test('opens the details beside the list and closes them keeping the page', async ({ page }) => {
  await page.goto('/characters?page=2');
  const details = page.getByRole('complementary', { name: 'Character details' });
  await expect(details).toBeHidden();

  await page.getByRole('link', { name: 'Summer Smith' }).click();
  await expect(page).toHaveURL(/\/characters\/3\?page=2$/u);
  await expect(details.getByRole('heading', { name: 'Summer Smith' })).toBeVisible();

  const listItem = await page.getByRole('link', { name: 'Beth Smith' }).boundingBox();
  const panel = await details.boundingBox();
  expect(listItem).not.toBeNull();
  expect(panel).not.toBeNull();
  expect(panel?.x).toBeGreaterThanOrEqual((listItem?.x ?? 0) + (listItem?.width ?? 0));

  await details.getByRole('link', { name: 'Close' }).click();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(details).toBeHidden();
});

test('searches from page 1 and puts the search into the URL', async ({ page }) => {
  await page.goto('/characters?page=2');

  const field = page.getByRole('searchbox', { name: 'Search by name' });
  await field.fill('rick');
  await field.press('Enter');

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Summer Smith' })).toBeHidden();
});

test('shows 404 for an unknown address and leads back to the list', async ({ page }) => {
  await page.goto('/nope');
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible();

  await page.getByRole('link', { name: 'Back to the characters' }).click();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('link', { name: 'Rick Sanchez' })).toBeVisible();
});

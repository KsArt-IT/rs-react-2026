import { expect } from '@playwright/test';
import { test } from './fixtures';

const LIGHT_BACKGROUND = 'rgb(255, 255, 255)';
const DARK_BACKGROUND = 'rgb(21, 24, 28)';

test('the chosen theme is applied and persists after reload', async ({ page }) => {
  const body = page.locator('body');
  const themeSwitch = page.getByRole('checkbox', { name: 'Dark theme' });

  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(body).toHaveCSS('background-color', LIGHT_BACKGROUND);
  await expect(themeSwitch).not.toBeChecked();

  await themeSwitch.click();
  await expect(body).toHaveCSS('background-color', DARK_BACKGROUND);
  await expect(themeSwitch).toBeChecked();

  await page.reload();
  await expect(body).toHaveCSS('background-color', DARK_BACKGROUND);
  await expect(themeSwitch).toBeChecked();
});

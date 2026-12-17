import { expect, test } from '@playwright/test';

// Smoke test — proves the Playwright setup works end-to-end against the built app.
// Replace / expand with real user-journey specs as you build the app (see TASK.md, Feature 9):
// paginate the list, open and close a detail view, search, and hit a 404.
test('root redirects to the characters list', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('heading', { name: /characters/iu })).toBeVisible();
});

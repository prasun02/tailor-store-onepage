import { expect, test } from '@playwright/test';

test('loads a usable startup state without horizontal overflow', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /sign in|supabase setup required/i })).toBeVisible();
  await expect(page.getByText('Faabrico', { exact: true }).first()).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
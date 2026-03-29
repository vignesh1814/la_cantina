import { test, expect } from '@playwright/test';

test('homepage login page loads', async ({ page }) => {
  await page.goto('http://localhost:4173/login');
  await expect(page.locator('form')).toBeVisible();
  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
});

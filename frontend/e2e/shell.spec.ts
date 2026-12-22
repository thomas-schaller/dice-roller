import { expect, test } from '@playwright/test';

test('charge le squelette CSR et son composant partagé', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Dice Roller' })).toBeVisible();
  await expect(page.locator('dice-ui')).toHaveCount(1);
  expect(errors).toEqual([]);
});

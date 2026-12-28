import { expect, test } from '@playwright/test';
import { fileURLToPath } from 'node:url';

async function capture(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path: fileURLToPath(new URL('../screenshots/' + name + '.png', import.meta.url)),
    fullPage: true,
    animations: 'disabled',
  });
}

test('lanceur Web, affichages bureau et mobile', async ({ page }) => {
  await page.route('**/api/v1/rolls', async route => {
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toEqual({
      groups: [{ faces: 6, quantity: 3, modifier: 2 }],
    });
    await route.fulfill({
      json: { groups: [{ faces: 6, values: [4, 6, 3], modifier: 2, total: 15 }], total: 15 },
    });
  });
  await page.goto('/');
  await expect(page.getByRole('radiogroup', { name: 'Type de dé' })).toBeVisible();
  await page.getByLabel('Nombre de dés', { exact: true }).fill('3');
  await page.getByLabel('Modificateur', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByTestId('roll-total')).toHaveText('15');
  await expect(page.locator('.result dice-face')).toHaveCount(3);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await capture(page, 'dice-desktop');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Thème sombre' }).click();
  await expect(page.getByRole('button', { name: 'Thème sombre' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('roll-total')).toHaveText('15');
  await capture(page, 'dice-mobile');
});

import { expect, test } from '@playwright/test';
import { parseRollResult } from '@thomas-schaller/dice-contracts';
test('lance les sept types avec le vrai moteur Java via le proxy', async ({ page }) => {
  test.skip(
    process.env['DICE_BACKEND_TEST'] !== '1',
    'Activer explicitement avec le backend configuré par DICE_BACKEND_URL.',
  );
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  for (const faces of [4, 6, 8, 10, 12, 20, 100]) {
    await page.getByLabel('Type de dé').selectOption({ label: `D${faces}` });
    await page.getByLabel('Nombre de dés').fill('3');
    await page.getByLabel('Modificateur', { exact: true }).fill('-2');
    const pending = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/v1/rolls') && response.request().method() === 'POST',
    );
    await page.getByRole('button', { name: 'Lancer les dés' }).click();
    const response = await pending;
    expect(response.status()).toBe(200);
    const payload: unknown = await response.json();
    const result = parseRollResult(payload);
    const group = result.groups[0];
    expect(group).toBeDefined();
    expect(group?.faces).toBe(faces);
    expect(group?.values).toHaveLength(3);
    expect(result.total).toBe(group?.values.reduce((sum, value) => sum + value, -2));
    await expect(page.getByTestId('roll-total')).toHaveText(String(result.total));
  }
  expect(errors).toEqual([]);
});

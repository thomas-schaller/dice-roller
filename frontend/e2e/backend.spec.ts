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
  for (const [faces, min, max] of [
    [4, 1, 4],
    [6, 1, 6],
    [8, 1, 8],
    [10, 0, 9],
    [12, 1, 12],
    [20, 1, 20],
    [100, 0, 99],
  ] as const) {
    await page.getByRole('radio', { name: `D${faces}`, exact: true }).check();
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
    expect(group?.modifier).toBe(-2);
    for (const value of group?.values ?? []) {
      expect(value).toBeGreaterThanOrEqual(min);
      expect(value).toBeLessThanOrEqual(max);
    }
    expect(group?.total).toBe(result.total);
    expect(result.total).toBe(group?.values.reduce((sum, value) => sum + value, -2));
    await expect(page.getByTestId('roll-total')).toHaveText(String(result.total));
  }
  expect(errors).toEqual([]);
});

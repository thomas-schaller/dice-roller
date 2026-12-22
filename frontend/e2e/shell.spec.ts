import { expect, test } from '@playwright/test';
const response = { groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }], total: 4 };
test('lance avec le serveur, conserve le résultat après erreur et réinitialise', async ({
  page,
}, testInfo) => {
  let requests = 0;
  await page.route('**/api/v1/rolls', async (route) => {
    requests++;
    expect(route.request().method()).toBe('POST');
    expect(route.request().postDataJSON()).toEqual({
      groups: [{ faces: 6, quantity: 1, modifier: 0 }],
    });
    if (requests === 1) await route.fulfill({ json: response });
    else await route.fulfill({ status: 503, json: { detail: 'unavailable' } });
  });
  await page.goto('/');
  await expect(
    page.getByText('De 1 à 100 dés. Modificateur entier, positif ou négatif.', { exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByTestId('roll-total')).toHaveText('4');
  await expect(page.getByRole('img', { name: 'D6 : 4' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('desktop.png'), fullPage: true });
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByRole('alert')).toContainText('moteur');
  await expect(page.getByTestId('roll-total')).toHaveText('4');
  expect(requests).toBe(2);
  await page.getByRole('button', { name: 'Réinitialiser' }).click();
  await expect(page.getByTestId('roll-total')).toHaveCount(0);
});
test('change de langue et de thème sans lancer, fonctionne au clavier sur mobile', async ({
  page,
}, testInfo) => {
  let requests = 0;
  await page.route('**/api/v1/rolls', async (route) => {
    requests++;
    await route.fulfill({ json: response });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Passer en anglais' }).click();
  await expect(page.getByRole('button', { name: 'Roll the dice' })).toBeVisible();
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(page.getByRole('button', { name: 'Dark theme' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(requests).toBe(0);
  await page.getByRole('button', { name: 'Roll the dice' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('roll-total')).toHaveText('4');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('mobile.png'), fullPage: true });
});
test('refuse une réponse incohérente sans afficher son total', async ({ page }) => {
  await page.route('**/api/v1/rolls', (route) =>
    route.fulfill({ json: { ...response, total: 99 } }),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByRole('alert')).toContainText('incohérent');
  await expect(page.getByTestId('roll-total')).toHaveCount(0);
});

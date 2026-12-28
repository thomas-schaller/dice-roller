import { expect, test } from '@playwright/test';
const response = { groups: [{ faces: 6, values: [4], modifier: 0, total: 4 }], total: 4 };
test('lance avec le serveur et conserve le résultat après erreur', async ({ page }, testInfo) => {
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
  await expect(page.getByRole('img', { name: 'Dé à 6 faces : 4' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('desktop.png'), fullPage: true });
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByRole('alert')).toContainText('moteur');
  await expect(page.getByTestId('roll-total')).toHaveText('4');
  expect(requests).toBe(2);
  await expect(page.getByRole('button', { name: 'Réinitialiser' })).toHaveCount(0);
});
test('cumule les dés à la demande puis remplace le résultat, y compris sur mobile', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.route('**/api/v1/rolls', (route) => route.fulfill({ json: response }));
  await page.goto('/');
  const retain = page.getByRole('checkbox', { name: 'Conserver' });
  const button = page.getByRole('button', { name: 'Lancer les dés' });
  await expect(retain).not.toBeChecked();
  const retainBox = await retain.boundingBox();
  const buttonBox = await button.boundingBox();
  expect(retainBox!.y).toBeGreaterThanOrEqual(buttonBox!.y);
  expect(retainBox!.y + retainBox!.height).toBeLessThanOrEqual(buttonBox!.y + buttonBox!.height);
  await button.click();
  await expect(page.getByTestId('roll-total')).toHaveText('4');
  await retain.check();
  await button.click();
  await expect(page.getByTestId('roll-total')).toHaveText('8');
  await expect(page.locator('.result dice-face')).toHaveCount(2);
  await retain.uncheck();
  await expect(page.getByTestId('roll-total')).toHaveText('8');
  await button.click();
  await expect(page.getByTestId('roll-total')).toHaveText('4');
  await expect(page.locator('.result dice-face')).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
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

for (const [faces, value] of [
  [10, 0],
  [10, 9],
  [100, 0],
  [100, 99],
] as const) {
  test(`affiche D${faces}=${value} reçu du serveur`, async ({ page }) => {
    await page.route('**/api/v1/rolls', async (route) => {
      expect(route.request().postDataJSON()).toEqual({
        groups: [{ faces, quantity: 1, modifier: 0 }],
      });
      await route.fulfill({
        json: { groups: [{ faces, values: [value], modifier: 0, total: value }], total: value },
      });
    });
    await page.goto('/');
    await page.getByRole('radio', { name: `D${faces}`, exact: true }).check();
    await page.getByRole('button', { name: 'Lancer les dés' }).click();
    await expect(page.getByTestId('roll-total')).toHaveText(String(value));
    if (faces === 100) {
      await expect(page.locator('.result dice-face svg text')).toHaveText(
        value === 0 ? ['00', '0'] : ['90', '9'],
      );
    } else {
      await expect(page.getByRole('img', { name: `Dé à 10 faces : ${value}` })).toBeVisible();
    }
  });
}
for (const faces of [10, 100] as const) {
  test(`refuse l'ancienne borne maximale du D${faces}`, async ({ page }) => {
    await page.route('**/api/v1/rolls', (route) =>
      route.fulfill({
        json: {
          groups: [{ faces, values: [faces], modifier: 0, total: faces }],
          total: faces,
        },
      }),
    );
    await page.goto('/');
    await page.getByRole('radio', { name: `D${faces}`, exact: true }).check();
    await page.getByRole('button', { name: 'Lancer les dés' }).click();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByTestId('roll-total')).toHaveCount(0);
  });
}

test('affiche le D4 détaillé à partir de 95 px et compact en dessous', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route('**/api/v1/rolls', (route) =>
    route.fulfill({
      json: { groups: [{ faces: 4, values: [3], modifier: 0, total: 3 }], total: 3 },
    }),
  );
  await page.goto('/');
  await page.getByRole('radio', { name: 'D4', exact: true }).check();
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  const face = page.locator('.result dice-face');
  await expect(face.locator('.details')).toBeVisible();
  await expect(face.locator('.compact')).toBeHidden();
  const desktopWidth = await face.evaluate((element) => element.clientWidth);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(face.locator('.compact')).toBeVisible();
  await expect(face.locator('.details')).toBeHidden();
  expect(await face.evaluate((element) => element.clientWidth)).toBeLessThan(desktopWidth);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(face.locator('.details')).toBeVisible();
  await face.evaluate((element) => element.style.setProperty('width', '94px'));
  await expect(face.locator('.details')).toBeHidden();
  await expect(face.locator('.compact')).toBeVisible();
  await face.evaluate((element) => element.style.setProperty('width', '95px'));
  await expect(face.locator('.details')).toBeVisible();
  await expect(face.locator('.compact')).toBeHidden();
});

test('trace les arêtes du D8 indépendamment des remplissages', async ({ page }) => {
  await page.route('**/api/v1/rolls', (route) =>
    route.fulfill({
      json: { groups: [{ faces: 8, values: [3], modifier: 0, total: 3 }], total: 3 },
    }),
  );
  await page.goto('/');
  await page.getByRole('radio', { name: 'D8', exact: true }).check();
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  const face = page.locator('.result dice-d8-face');
  await expect(face.locator('.edges')).toHaveCSS('fill', 'none');
  await expect(face.locator('.edges')).not.toHaveCSS('stroke', 'none');
  await expect(face.locator('.facets path')).toHaveCount(3);
  for (const facet of await face.locator('.facets path').all())
    await expect(facet).toHaveCSS('stroke', 'none');
});

test('sélectionne au clavier et conserve le choix en anglais et en thème sombre', async ({
  page,
}) => {
  await page.goto('/');
  const group = page.getByRole('radiogroup', { name: 'Type de dé' });
  await expect(group.getByRole('radio')).toHaveCount(7);
  const six = group.getByRole('radio', { name: 'D6' });
  await expect(six).toBeChecked();
  await six.focus();
  await page.keyboard.press('ArrowRight');
  const eight = page.getByRole('radio', { name: 'D8' });
  await expect(eight).toBeFocused();
  await expect(eight).toBeChecked();
  await expect(eight.locator('..')).toHaveCSS('outline-style', 'solid');
  await page.getByRole('button', { name: 'Passer en anglais' }).click();
  await page.getByRole('button', { name: 'Dark theme' }).click();
  await expect(page.getByRole('radiogroup', { name: 'Die type' })).toBeVisible();
  await expect(eight).toBeChecked();
  await page.setViewportSize({ width: 320, height: 740 });
  await page.getByRole('radio', { name: 'D100' }).check();
  await expect(eight).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('affiche uniquement le bandeau et le lanceur avec leur icône locale', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.brand')).toHaveText('Lanceur de dés');
  await expect(page.locator('.intro, footer, dice-roller header')).toHaveCount(0);
  const icon = page.locator('.brand img');
  await expect(icon).toBeVisible();
  expect(
    await icon.evaluate((element) => (element as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute('href', 'dice-roller.svg');
  await expect(icon).toHaveAttribute('src', 'dice-roller.svg');
  const logo = await page.request.get('/dice-roller.svg');
  expect(logo.ok()).toBe(true);
  expect(await logo.text()).toContain('#256347');
  await page.getByRole('button', { name: 'Thème sombre' }).click();
  await expect(icon).toHaveAttribute('src', 'dice-roller.svg');
  await page.route('**/api/v1/rolls', (route) => route.fulfill({ json: response }));
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByTestId('roll-total')).toHaveText('4');
  await expect(page.locator('.result-heading')).not.toContainText('Groupe');
});

test('champs compacts et remplacement après reprise du focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const quantity = page.getByRole('spinbutton', { name: 'Nombre de dés' });
  const modifier = page.getByRole('spinbutton', { name: 'Modificateur' });
  await expect(page.getByRole('button', { name: 'Diminuer Nombre de dés' })).toBeDisabled();
  await page.getByRole('button', { name: 'Augmenter Nombre de dés' }).click();
  await expect(quantity).toHaveValue('2');
  await page.getByRole('button', { name: 'Diminuer Modificateur' }).click();
  await expect(modifier).toHaveValue('-1');
  await quantity.focus();
  await page.keyboard.type('8');
  await expect(quantity).toHaveValue('8');
  await modifier.focus();
  await page.keyboard.type('3');
  await expect(modifier).toHaveValue('3');
  const quantityBox = await quantity.boundingBox();
  const modifierBox = await modifier.boundingBox();
  expect(quantityBox?.y).toBe(modifierBox?.y);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('change de mode et lance une seule expression multigroupe', async ({ page }) => {
  await page.route('**/api/v1/rolls', async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      groups: [
        { faces: 6, quantity: 2, modifier: 0 },
        { faces: 20, quantity: 1, modifier: 2 },
      ],
    });
    await route.fulfill({
      json: {
        groups: [
          { faces: 6, values: [3, 4], modifier: 0, total: 7 },
          { faces: 20, values: [12], modifier: 2, total: 14 },
        ],
        total: 21,
      },
    });
  });
  await page.goto('/');
  const mode = page.getByRole('combobox', { name: 'Mode de lancer' });
  await expect(mode).toHaveValue('modifier');
  await mode.selectOption('simple');
  await expect(page.getByRole('spinbutton')).toHaveCount(1);
  await mode.selectOption('advanced');
  await page.getByRole('button', { name: 'Ajouter un groupe' }).click();
  const groups = page.locator('.group-fields');
  await expect(groups).toHaveCount(2);
  await groups.nth(0).getByRole('spinbutton', { name: 'Nombre de dés' }).fill('2');
  await groups.nth(1).getByRole('radio', { name: 'D20' }).check();
  await groups.nth(1).getByRole('spinbutton', { name: 'Modificateur' }).fill('2');
  await page.getByRole('button', { name: 'Lancer les dés' }).click();
  await expect(page.getByTestId('roll-total')).toHaveText('21');
  await expect(page.locator('.result-heading')).toHaveCount(2);
});

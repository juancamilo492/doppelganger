import { expect, test } from '@playwright/test';
import { collectErrors, drag } from './support';

test('la versión publicada abre, responde al dedo y no expone el juego', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();

  expect(await page.evaluate(() => window.__game)).toBeUndefined();

  // Sin acceso al estado, se comprueba lo que se ve: la imagen cambia al arrastrar desde el centro.
  const size = page.viewportSize();
  if (!size) {
    throw new Error('La prueba necesita un tamaño de pantalla fijo');
  }
  const center = { x: size.width / 2, y: size.height / 2 };

  // Dos capturas iguales seguidas indican que el juego ya dibujó y quedó quieto.
  let before = await page.screenshot();
  await expect
    .poll(async () => {
      const previous = before;
      before = await page.screenshot();
      return previous.equals(before) && before.length > 2000;
    })
    .toBe(true);

  await drag(page, center, { x: center.x + 150, y: center.y }, true);
  await expect.poll(async () => (await page.screenshot()).equals(before)).toBe(false);

  expect(errors).toEqual([]);
});

import { expect, test } from '@playwright/test';
import { collectErrors, createPlayer } from './support';

test('la versión publicada abre, responde al dedo y no expone el juego', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page.locator('canvas')).toBeVisible();

  expect(await page.evaluate(() => window.__game)).toBeUndefined();

  // Dos capturas iguales seguidas indican que el juego ya dibujó y quedó quieto.
  let before = await page.screenshot();
  await expect
    .poll(async () => {
      const previous = before;
      before = await page.screenshot();
      return previous.equals(before) && before.length > 2000;
    })
    .toBe(true);

  // Sin acceso al estado, se comprueba lo que se ve: con el dedo ya levantado, el rey quedó en otro lugar.
  const player = await createPlayer(page, true);
  await player.right();
  await page.waitForTimeout(500);
  await player.stop();
  await page.waitForTimeout(200);
  expect((await page.screenshot()).equals(before)).toBe(false);

  expect(errors).toEqual([]);
});

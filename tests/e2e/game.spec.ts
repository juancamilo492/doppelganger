import { expect, test } from '@playwright/test';
import { collectErrors, drag, openGame, rectangleOnScreen } from './support';

test('el rectángulo sigue al dedo o al mouse', async ({ page, hasTouch }, testInfo) => {
  const errors = collectErrors(page);
  await openGame(page);

  const start = await rectangleOnScreen(page);
  const target = { x: start.x + 120, y: start.y - 40 };
  await drag(page, start, target, hasTouch);

  await expect.poll(async () => Math.abs((await rectangleOnScreen(page)).x - target.x)).toBeLessThan(3);
  await expect.poll(async () => Math.abs((await rectangleOnScreen(page)).y - target.y)).toBeLessThan(3);

  await testInfo.attach('pantalla', { body: await page.screenshot(), contentType: 'image/png' });
  expect(errors).toEqual([]);
});

test('el rectángulo no se sale de la pantalla', async ({ page, hasTouch }) => {
  await openGame(page);

  const start = await rectangleOnScreen(page);
  await drag(page, start, { x: 1, y: 1 }, hasTouch);

  const end = await rectangleOnScreen(page);
  expect(end.x).toBeLessThan(start.x);
  expect(end.x).toBeGreaterThan(10);
  expect(end.y).toBeGreaterThan(10);
});

test('el juego llena la pantalla y se acomoda al girarla', async ({ page }) => {
  const errors = collectErrors(page);
  await openGame(page);

  const original = page.viewportSize();
  if (!original) {
    throw new Error('La prueba necesita un tamaño de pantalla fijo');
  }

  for (const size of [original, { width: original.height, height: original.width }]) {
    await page.setViewportSize(size);
    await expect
      .poll(async () => {
        const box = await page.locator('canvas').boundingBox();
        return box && Math.abs(box.width - size.width) <= 1 && Math.abs(box.height - size.height) <= 1;
      })
      .toBe(true);

    const center = await rectangleOnScreen(page);
    expect(center.x).toBeGreaterThan(0);
    expect(center.x).toBeLessThan(size.width);
    expect(center.y).toBeGreaterThan(0);
    expect(center.y).toBeLessThan(size.height);
  }

  expect(errors).toEqual([]);
});

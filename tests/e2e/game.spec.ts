import { expect, test } from '@playwright/test';
import {
  collectErrors,
  compareReplay,
  createPlayer,
  isActive,
  king,
  kingReaches,
  levelState,
  openLevel,
  perform,
  pose,
  watchSteps,
  type Cue,
} from './support';

const FULL_JUMP = 24;
const jumpAt = (at: number): Cue => ({ at, press: 'jump', hold: FULL_JUMP });

/** Corre por el bosque hasta después del último hueco. */
const RUN_TO_HUNTER: Cue[] = [{ press: 'right' }, ...[262, 400, 582, 886].map(jumpAt)];

test('se completa el bosque y la repetición es igual a lo jugado', async ({ page, hasTouch }, testInfo) => {
  test.setTimeout(120_000);
  const errors = collectErrors(page);
  await openLevel(page);
  await watchSteps(page);

  const taken = await perform(page, hasTouch, [
    ...RUN_TO_HUNTER,
    { at: 1326, press: 'strike', hold: 3 },
    { seen: ['hunter-1', 'fallen'] },
  ]);
  expect(taken.at(-2)?.actors['hunter-1']?.pose).toBe('tremble');

  await expect.poll(() => isActive(page, 'Replay'), { timeout: 30_000 }).toBe(true);
  const result = await compareReplay(page);
  await testInfo.attach('repetición', { body: await page.screenshot(), contentType: 'image/png' });

  expect(result.steps).toBeGreaterThan(600);
  expect(result.lastStep).toBe(result.steps - 1);
  expect(result.compared).toBeGreaterThan(100);
  expect(result.different).toEqual([]);
  expect(errors).toEqual([]);
});

test('el bosque se termina sin herir a nadie', async ({ page, hasTouch }) => {
  test.setTimeout(60_000);
  await openLevel(page);

  const taken = await perform(page, hasTouch, [...RUN_TO_HUNTER, jumpAt(1096), jumpAt(1186), { at: 1420 }]);
  expect(['calm', 'tremble']).toContain(taken.at(-1)?.actors['hunter-1']?.pose);

  await expect.poll(() => isActive(page, 'Replay'), { timeout: 30_000 }).toBe(true);
});

test('con las entradas del navegador, mueve y salta a la vez', async ({ page, hasTouch }) => {
  await openLevel(page);
  const player = await createPlayer(page, hasTouch);

  await player.right();
  await kingReaches(page, 70);
  const before = await king(page);
  const flying = page.waitForFunction((ground) => {
    const { x, y } = window
      .__game!.scene.getScene<import('../../src/scenes/LevelScene').LevelScene>('Level')
      .snapshot().actors['king']!;
    return y < ground - 30 ? { x, y } : null;
  }, before.y);
  await player.jump();
  expect((await (await flying).jsonValue())!.x).toBeGreaterThan(before.x);

  // Soltar el salto no detiene la carrera: son dos dedos distintos.
  const after = (await king(page)).x;
  await expect.poll(async () => (await king(page)).x).toBeGreaterThan(after);
  await player.stop();
});

test('el salto llega a 3,5 casillas, y soltar pronto da uno corto', async ({ page, hasTouch }) => {
  await openLevel(page);
  await watchSteps(page);
  const ground = (await king(page)).y;

  const highest = async (hold: number): Promise<number> => {
    const [start, end] = await perform(page, hasTouch, [
      { press: 'jump', hold },
      { wait: 3, seen: ['king', 'air'] },
      { seen: ['king', 'idle'] },
    ]).then((taken) => [taken[0]!.steps, taken[2]!.steps]);
    return page.evaluate(
      ([from, to]) => {
        const { __seen } = window as unknown as { __seen: { king: { y: number } }[] };
        return Math.min(...__seen.slice(from, to).map((actors) => actors.king.y));
      },
      [start, end],
    );
  };

  expect(ground - (await highest(40))).toBeCloseTo(56, 0);
  expect(ground - (await highest(2))).toBeLessThan(25);
});

test('caer al vacío reinicia el intento de inmediato', async ({ page, hasTouch }) => {
  await openLevel(page);
  const start = await king(page);

  await perform(page, hasTouch, [{ press: 'right' }, { at: 285, release: 'right' }]);
  await expect.poll(async () => (await king(page)).x).toBeLessThan(start.x + 1);
  expect(await isActive(page, 'Level')).toBe(true);
});

test('un toque hiere, seguir oprimiendo no mata y un toque nuevo mantenido sí', async ({ page, hasTouch }) => {
  await openLevel(page, 'practica');

  const taken = await perform(page, hasTouch, [
    { press: 'right' },
    { at: 178, release: 'right' },
    { press: 'strike' },
    { wait: 90, release: 'strike' }, // Más del doble de lo que toma matar.
    { wait: 5, press: 'strike', hold: 3 },
    { wait: 60, press: 'strike' }, // Un toque corto tampoco mató.
    { wait: 34 },
    { wait: 6, release: 'strike' },
  ]);

  expect(taken.map(({ actors }) => actors['hunter-1']!.pose).slice(2)).toEqual([
    'tremble',
    'fallen',
    'fallen',
    'fallen',
    'fallen',
    'dead',
  ]);
  expect(await pose(page, 'hunter-2')).not.toBe('fallen');
});

test('el muñeco quita un corazón si no se desvía, y queda aturdido si se desvía', async ({ page, hasTouch }) => {
  test.setTimeout(60_000);
  await openLevel(page, 'practica');

  const taken = await perform(page, hasTouch, [
    { press: 'right' },
    ...[165, 261, 357].map(jumpAt), // Por encima de los tres cazadores.
    { at: 585, release: 'right' },
    { seen: ['dummy-1', 'recover'] },
    { seen: ['dummy-1', 'windup'], wait: 15, press: 'strike', hold: 3 },
    { wait: 2 },
  ]);

  expect(taken.at(-3)?.hearts).toBe(2);
  expect(taken.at(-1)?.actors['dummy-1']?.pose).toBe('stunned');
  expect((await levelState(page)).hearts).toBe(2);
});

test('se pausa al cambiar de aplicación y no sigue corriendo al volver', async ({ page, hasTouch }) => {
  const errors = collectErrors(page);
  await openLevel(page);
  const player = await createPlayer(page, hasTouch);

  await player.right();
  await kingReaches(page, 80);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await expect.poll(() => isActive(page, 'Pause')).toBe(true);
  const stopped = await king(page);
  await page.waitForTimeout(400);
  expect((await king(page)).x).toBe(stopped.x);
  await player.stop();

  // Soltar el dedo ya cuenta como toque para seguir. En PC hace falta un clic.
  if (!hasTouch) {
    await page.mouse.click(200, 200);
  }
  await expect.poll(() => isActive(page, 'Level')).toBe(true);
  const resumed = (await king(page)).x;
  await page.waitForTimeout(300);
  expect(Math.abs((await king(page)).x - resumed)).toBeLessThan(3);
  expect(errors).toEqual([]);
});

test('el juego llena la pantalla y se acomoda al girarla', async ({ page, hasTouch }) => {
  const errors = collectErrors(page);
  await openLevel(page);

  const original = page.viewportSize();
  if (!original) {
    throw new Error('La prueba necesita un tamaño de pantalla fijo');
  }
  const vertical = { width: Math.min(original.width, original.height), height: Math.max(original.width, original.height) };

  for (const size of [original, vertical, original]) {
    await page.setViewportSize(size);
    await expect
      .poll(async () => {
        const box = await page.locator('canvas').boundingBox();
        return box && Math.abs(box.width - size.width) <= 1 && Math.abs(box.height - size.height) <= 1;
      })
      .toBe(true);
    if (size === vertical) {
      // En celular vertical no se puede jugar: se avisa y un toque no quita el aviso.
      await expect.poll(() => isActive(page, 'Pause')).toBe(hasTouch);
      if (hasTouch) {
        await page.touchscreen.tap(100, 100);
        await page.waitForTimeout(200);
        expect(await isActive(page, 'Pause')).toBe(true);
      }
    }
  }

  if (hasTouch) {
    await page.touchscreen.tap(100, 100);
  }
  await expect.poll(() => isActive(page, 'Level')).toBe(true);
  expect(errors).toEqual([]);
});

test('si el celular ya está vertical al abrir, avisa y se puede jugar al girarlo', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'Solo aplica al celular');
  const horizontal = page.viewportSize()!;
  await page.setViewportSize({ width: horizontal.height, height: horizontal.width });
  await page.goto('/');
  await expect.poll(() => isActive(page, 'Pause')).toBe(true);

  await page.setViewportSize(horizontal);
  await expect.poll(() => page.evaluate(() => window.__game!.scale.isGameLandscape)).toBe(true);
  await page.touchscreen.tap(100, 100);
  await expect.poll(() => isActive(page, 'Level')).toBe(true);

  const player = await createPlayer(page, hasTouch);
  await player.right();
  await kingReaches(page, 90);
  await player.stop();
});

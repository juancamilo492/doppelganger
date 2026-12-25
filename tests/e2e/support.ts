import { expect, type Page } from '@playwright/test';

interface ScreenPoint {
  x: number;
  y: number;
}

/** Junta los errores de la página. Llamar antes de abrir el juego. */
export function collectErrors(page: Page): string[] {
  const errors: string[] = [];

  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(message.text());
    }
  });
  page.on('requestfailed', (request) => errors.push(`No cargó ${request.url()}`));

  return errors;
}

/** Abre el juego en desarrollo y espera a que la escena esté lista. */
export async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => window.__game?.scene.isActive('TouchTest') ?? false)).toBe(true);
}

/** Centro del rectángulo en píxeles de la página, que es donde caen el mouse y el dedo. */
export function rectangleOnScreen(page: Page): Promise<ScreenPoint> {
  return page.evaluate(() => {
    const game = window.__game;
    const rectangle = game?.scene.getScene('TouchTest').children.list.find((child) => child.type === 'Rectangle');

    if (!game || !rectangle) {
      throw new Error('El rectángulo no existe');
    }

    const { x, y } = rectangle as Phaser.GameObjects.Rectangle;
    const canvas = game.canvas.getBoundingClientRect();

    return {
      x: canvas.left + (x * canvas.width) / game.scale.width,
      y: canvas.top + (y * canvas.height) / game.scale.height,
    };
  });
}

/** Arrastra con el dedo si la pantalla es táctil, y con el mouse si no. */
export async function drag(page: Page, from: ScreenPoint, to: ScreenPoint, touch: boolean): Promise<void> {
  const steps = 8;
  const path = Array.from({ length: steps }, (_, index) => {
    const progress = (index + 1) / steps;

    return { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress };
  });

  if (!touch) {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    for (const point of path) {
      await page.mouse.move(point.x, point.y);
    }
    await page.mouse.up();
    return;
  }

  // Playwright solo sabe tocar, no arrastrar con el dedo. El protocolo de Chromium sí.
  const session = await page.context().newCDPSession(page);

  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  for (const point of path) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
}

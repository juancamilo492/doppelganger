import { expect, type CDPSession, type Page } from '@playwright/test';
import { IDOL, VIEW } from '../../src/config/balance';
import { buttonCenter } from '../../src/core/touch';
import type { ActorFrame } from '../../src/core/recording';
import type { IdolScene } from '../../src/scenes/IdolScene';
import type { LevelScene } from '../../src/scenes/LevelScene';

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

/** Abre un nivel en desarrollo y espera a que el rey esté en el suelo. */
export async function openLevel(page: Page, level = 'bosque'): Promise<void> {
  await page.goto(`/?nivel=${level}`);
  await expect.poll(() => isActive(page, 'Level')).toBe(true);
  await page.waitForFunction(() => {
    const scene = window.__game?.scene.getScene<LevelScene>('Level');
    return scene?.snapshot().actors['king']?.pose === 'idle';
  });
}

export function isActive(page: Page, scene: 'Level' | 'Idol' | 'Pause'): Promise<boolean> {
  return page.evaluate((key) => window.__game?.scene.isActive(key) ?? false, scene);
}

export function levelState(page: Page): Promise<ReturnType<LevelScene['snapshot']>> {
  return page.evaluate(() => window.__game!.scene.getScene<LevelScene>('Level').snapshot());
}

export async function king(page: Page): Promise<ActorFrame> {
  return (await levelState(page)).actors['king']!;
}

export async function pose(page: Page, actor: string): Promise<string | undefined> {
  return (await levelState(page)).actors[actor]?.pose;
}

/** Espera a que el rey pase de cierto punto hacia la derecha. */
export async function kingReaches(page: Page, x: number): Promise<void> {
  await page.waitForFunction(
    (target) => (window.__game!.scene.getScene<LevelScene>('Level').snapshot().actors['king']?.x ?? 0) >= target,
    x,
    { timeout: 10_000 },
  );
}

type Control = 'right' | 'left' | 'jump' | 'strike';

/** Una acción del guion. Espera a que se cumpla la condición, luego `wait` pasos, y actúa. */
export interface Cue {
  /** El rey pasó de este punto. */
  at?: number;
  /** Un personaje está en esta pose. */
  seen?: [actor: string, pose: string];
  wait?: number;
  press?: Control;
  release?: Control;
  /** Suelta solo, después de estos pasos. */
  hold?: number;
}

type Snapshot = ReturnType<LevelScene['snapshot']>;

/**
 * Juega un guion desde la misma página, contando en pasos de la física, y devuelve el estado justo antes de
 * cada acción. Manda eventos de teclado o de toque como los del navegador, pero sin la demora de Playwright:
 * así un salto sale en el punto exacto aunque el equipo esté lento.
 */
export async function perform(page: Page, touch: boolean, cues: Cue[]): Promise<Snapshot[]> {
  const screen = page.viewportSize()!;
  const stick = { x: screen.width * 0.2, y: screen.height * 0.7 };
  const setup = { cues, touch, stick, jump: buttonOnPage(screen, 'jump'), strike: buttonOnPage(screen, 'strike') };

  return page.evaluate(({ cues, touch, stick, jump, strike }) => {
    const game = window.__game!;
    const level = game.scene.getScene<LevelScene>('Level');
    const fingers = new Map<number, Touch>();

    const sendTouch = (type: string, id: number, point: { x: number; y: number }): void => {
      const finger = new Touch({
        identifier: id,
        target: game.canvas,
        clientX: point.x,
        clientY: point.y,
        pageX: point.x,
        pageY: point.y,
      });
      if (type === 'touchend') {
        fingers.delete(id);
      } else {
        fingers.set(id, finger);
      }
      const touches = [...fingers.values()];
      game.canvas.dispatchEvent(
        new TouchEvent(type, { changedTouches: [finger], touches, targetTouches: touches, bubbles: true, cancelable: true }),
      );
    };
    const sendKey = (type: string, keyCode: number): void => {
      const event = new KeyboardEvent(type, { bubbles: true, cancelable: true });
      // Phaser lee `keyCode`, que el navegador no deja escribir al crear el evento.
      Object.defineProperty(event, 'keyCode', { value: keyCode });
      window.dispatchEvent(event);
    };
    const keys = { right: 68, left: 65, jump: 32, strike: 74 };

    const set = (control: Control, down: boolean): void => {
      if (!touch) {
        sendKey(down ? 'keydown' : 'keyup', keys[control]);
      } else if (control === 'jump' || control === 'strike') {
        sendTouch(down ? 'touchstart' : 'touchend', control === 'jump' ? 2 : 3, control === 'jump' ? jump : strike);
      } else {
        sendTouch(down ? 'touchstart' : 'touchend', 1, stick);
        if (down) {
          sendTouch('touchmove', 1, { x: stick.x + (control === 'right' ? 40 : -40), y: stick.y });
        }
      }
    };

    return new Promise<Snapshot[]>((resolve, reject) => {
      const taken: Snapshot[] = [];
      const releases: { control: Control; steps: number }[] = [];
      let waited: number | null = null;
      let idle = 0;

      const step = (): void => {
        for (const release of [...releases]) {
          release.steps -= 1;
          if (release.steps <= 0) {
            releases.splice(releases.indexOf(release), 1);
            set(release.control, false);
          }
        }

        for (let cue = cues[taken.length]; cue; cue = cues[taken.length]) {
          const now = level.snapshot();
          const ready =
            waited !== null ||
            ((cue.at === undefined || now.actors['king']!.x >= cue.at) &&
              (cue.seen === undefined || now.actors[cue.seen[0]]?.pose === cue.seen[1]));
          if (!ready) {
            break;
          }
          waited ??= 0;
          if (waited < (cue.wait ?? 0)) {
            waited += 1;
            break;
          }
          if (cue.release) {
            set(cue.release, false);
          }
          if (cue.press) {
            set(cue.press, true);
            if (cue.hold !== undefined) {
              releases.push({ control: cue.press, steps: cue.hold });
            }
          }
          taken.push(now);
          waited = null;
          idle = 0;
        }

        idle += 1;
        if (taken.length === cues.length && releases.length === 0) {
          level.physics.world.off('worldstep', step);
          resolve(taken);
        } else if (idle > 900) {
          level.physics.world.off('worldstep', step);
          reject(new Error(`El guion se detuvo en la acción ${taken.length}: ${JSON.stringify(cues[taken.length])}`));
        }
      };
      level.physics.world.on('worldstep', step);
    });
  }, setup);
}

/** Centro de un botón en píxeles de la página. El juego ocupa la pantalla completa, con la altura base. */
function buttonOnPage(page: { width: number; height: number }, name: 'jump' | 'strike'): ScreenPoint {
  const zoom = Math.min(page.width / VIEW.width, page.height / VIEW.height);
  const { x, y } = buttonCenter(name, { width: page.width / zoom, height: page.height / zoom });

  return { x: x * zoom, y: y * zoom };
}

/** Manos del jugador con las entradas del navegador, incluida su demora. Para lo que no exige puntería. */
export interface Player {
  right(): Promise<void>;
  stop(): Promise<void>;
  jump(): Promise<void>;
}

export async function createPlayer(page: Page, touch: boolean): Promise<Player> {
  return touch ? new TouchPlayer(page, await page.context().newCDPSession(page)) : new KeyboardPlayer(page);
}

class KeyboardPlayer implements Player {
  constructor(private readonly page: Page) {}

  right(): Promise<void> {
    return this.page.keyboard.down('d');
  }

  stop(): Promise<void> {
    return this.page.keyboard.up('d');
  }

  jump(): Promise<void> {
    return this.page.keyboard.press('Space', { delay: 350 });
  }
}

/** Playwright solo sabe tocar con un dedo. El protocolo de Chromium permite varios a la vez. */
class TouchPlayer implements Player {
  private readonly fingers = new Map<number, ScreenPoint>();

  constructor(
    private readonly page: Page,
    private readonly session: CDPSession,
  ) {}

  async right(): Promise<void> {
    const { width, height } = this.page.viewportSize()!;
    const start = { x: width * 0.2, y: height * 0.7 };
    await this.down(1, start);
    this.fingers.set(1, { x: start.x + 40, y: start.y });
    await this.send('touchMove', [...this.fingers]);
  }

  stop(): Promise<void> {
    return this.up(1);
  }

  async jump(): Promise<void> {
    await this.down(2, buttonOnPage(this.page.viewportSize()!, 'jump'));
    await this.page.waitForTimeout(350);
    await this.up(2);
  }

  private async down(id: number, point: ScreenPoint): Promise<void> {
    this.fingers.set(id, point);
    await this.send('touchStart', [...this.fingers]);
  }

  private async up(id: number): Promise<void> {
    const point = this.fingers.get(id);
    if (point) {
      this.fingers.delete(id);
      await this.send('touchEnd', [[id, point]]);
    }
  }

  /** Al tocar o mover se envían todos los dedos apoyados. Al levantar, solo el que se levanta. */
  private async send(type: 'touchStart' | 'touchMove' | 'touchEnd', fingers: [number, ScreenPoint][]): Promise<void> {
    const touchPoints = fingers.map(([id, point]) => ({ id, ...point }));
    await this.session.send('Input.dispatchTouchEvent', { type, touchPoints });
  }
}

/** Anota por aparte lo que se ve en cada paso del juego, para compararlo después con la repetición. */
export async function watchSteps(page: Page): Promise<void> {
  await page.evaluate(() => {
    const level = window.__game!.scene.getScene<LevelScene>('Level');
    const seen: Record<string, ActorFrame>[] = [];
    let last = -1;
    level.physics.world.on('worldstep', () => {
      const { steps, actors } = level.snapshot();
      if (steps !== last) {
        last = steps;
        seen.length = steps;
        seen[steps - 1] = actors;
      }
    });
    (window as unknown as { __seen: typeof seen }).__seen = seen;
  });
}

/** Mira al fantasma repetir todo el recorrido, sin tocar nada, y devuelve cuántos cuadros comparó y cuáles no coincidieron. */
export function compareGhost(page: Page): Promise<{ compared: number; steps: number; lastStep: number; different: number[] }> {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        const { __seen: seen } = window as unknown as { __seen: (Record<string, ActorFrame> | undefined)[] };
        const idol = window.__game!.scene.getScene<IdolScene>('Idol');
        const different: number[] = [];
        let compared = 0;
        const check = (): void => {
          const { step, done, actors } = idol.snapshot();
          const expected = seen[step];
          if (expected) {
            compared += 1;
            if (JSON.stringify(sorted(expected)) !== JSON.stringify(sorted(actors))) {
              different.push(step);
            }
          }
          if (done) {
            idol.events.off('postupdate', check);
            resolve({ compared, steps: seen.length, lastStep: step, different });
          }
        };
        const sorted = (actors: Record<string, ActorFrame>): [string, ActorFrame][] =>
          Object.entries(actors).sort(([a], [b]) => a.localeCompare(b));
        idol.events.on('postupdate', check);
      }),
  );
}

export type IdolSnapshot = ReturnType<IdolScene['snapshot']>;

export function idolState(page: Page): Promise<IdolSnapshot> {
  return page.evaluate(() => window.__game!.scene.getScene<IdolScene>('Idol').snapshot());
}

/** Espera a que la fase del ídolo llegue a cierto momento. */
export async function idolReaches(page: Page, phase: IdolSnapshot['phase']): Promise<void> {
  await expect
    .poll(async () => (await isActive(page, 'Idol')) && (await idolState(page)).phase, { timeout: 40_000 })
    .toBe(phase);
}

/**
 * Juega la fase del ídolo desde la misma página: acompaña al fantasma y va hacia cada herido apenas cae.
 * Usa el dedo o el mouse, con eventos como los del navegador. Devuelve el estado de cada paso visto.
 */
export async function guideIdol(page: Page, touch: boolean): Promise<IdolSnapshot[]> {
  return page.evaluate(
    ({ touch, fingerOffset }) => {
      const game = window.__game!;
      const scene = game.scene.getScene<IdolScene>('Idol');
      const { canvas } = game;
      const seen: IdolSnapshot[] = [];
      let down = false;

      const pointAt = (world: { x: number; y: number }): void => {
        const camera = scene.cameras.main;
        const zoom = canvas.clientWidth / game.scale.width;
        const limit = (value: number, max: number): number => Math.min(Math.max(value, 2), max - 2);
        const x = limit(world.x - camera.scrollX, game.scale.width) * zoom;
        const y = limit(world.y + (touch ? fingerOffset : 0) - camera.scrollY, game.scale.height) * zoom;
        if (!touch) {
          canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: x, clientY: y, bubbles: true, cancelable: true }));
          return;
        }
        const finger = new Touch({ identifier: 7, target: canvas, clientX: x, clientY: y, pageX: x, pageY: y });
        const touches = { changedTouches: [finger], touches: [finger], targetTouches: [finger] };
        canvas.dispatchEvent(
          new TouchEvent(down ? 'touchmove' : 'touchstart', { ...touches, bubbles: true, cancelable: true }),
        );
        down = true;
      };

      return new Promise<IdolSnapshot[]>((resolve) => {
        const step = (): void => {
          const now = scene.snapshot();
          seen.push(now);
          if (now.phase === 'ending' || now.phase === 'ended') {
            scene.events.off('postupdate', step);
            if (down) {
              const finger = new Touch({ identifier: 7, target: canvas, clientX: 0, clientY: 0 });
              canvas.dispatchEvent(new TouchEvent('touchend', { changedTouches: [finger], bubbles: true, cancelable: true }));
            }
            resolve(seen);
            return;
          }
          const hurt = Object.entries(now.fates).find(([, fate]) => fate === 'waiting');
          pointAt(now.actors[hurt ? hurt[0] : 'king']!);
        };
        scene.events.on('postupdate', step);
      });
    },
    { touch, fingerOffset: IDOL.fingerOffset },
  );
}

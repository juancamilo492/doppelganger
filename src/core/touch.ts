import { TOUCH } from '../config/balance';

interface Point {
  x: number;
  y: number;
}

export type TouchRole = 'stick' | 'jump' | 'strike';
type TouchButton = Exclude<TouchRole, 'stick'>;

/** Centro de un botón. Se mide desde la esquina inferior derecha, donde queda el pulgar. */
export function buttonCenter(button: TouchButton, screen: { width: number; height: number }): Point {
  return { x: screen.width - TOUCH[button].right, y: screen.height - TOUCH[button].bottom };
}

/** Qué controla un dedo según dónde se apoya. Conserva ese papel hasta levantarse. */
export function touchRole(point: Point, screen: { width: number; height: number }): TouchRole | null {
  if (point.x < screen.width / 2) {
    return 'stick';
  }

  // Las zonas se cruzan: gana el botón del que se está más cerca, en proporción a su zona.
  let best: { button: TouchButton; closeness: number } | null = null;
  for (const button of ['jump', 'strike'] as const) {
    const center = buttonCenter(button, screen);
    const closeness = Math.hypot(point.x - center.x, point.y - center.y) / TOUCH[button].zone;
    if (closeness <= 1 && (!best || closeness < best.closeness)) {
      best = { button, closeness };
    }
  }
  return best?.button ?? null;
}

/** Palanca que nace donde se apoya el pulgar y lo sigue si se aleja. */
export class Stick {
  constructor(private origin: number) {}

  get x(): number {
    return this.origin;
  }

  move(x: number): -1 | 0 | 1 {
    const { stickRadius, stickDeadZone } = TOUCH;
    this.origin = Math.min(Math.max(this.origin, x - stickRadius), x + stickRadius);

    const distance = x - this.origin;
    if (Math.abs(distance) < stickDeadZone) {
      return 0;
    }
    return distance > 0 ? 1 : -1;
  }
}

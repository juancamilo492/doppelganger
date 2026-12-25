import { KING } from '../config/balance';
import type { ButtonState } from './actions';
import { STEP_SECONDS, toSteps } from './steps';

export interface JumpMotion {
  gravity: number;
  /** Velocidad inicial hacia arriba. */
  speed: number;
}

/**
 * Gravedad y velocidad para saltar una altura en un tiempo dado.
 * La física aplica la gravedad antes de mover, así que se compensa medio paso para llegar a la altura pedida.
 */
export function jumpMotion(height: number, duration: number): JumpMotion {
  const gravity = (8 * height) / duration ** 2;

  return { gravity, speed: (4 * height) / duration + (gravity * STEP_SECONDS) / 2 };
}

/** Decide cuándo saltar y cuándo cortar el salto. Se llama una vez por paso. */
export class JumpControl {
  private sinceGround = Infinity;
  private sincePress = Infinity;
  private canCut = false;

  step(grounded: boolean, button: ButtonState): 'start' | 'cut' | null {
    this.sinceGround = grounded ? 0 : this.sinceGround + 1;
    this.sincePress = button.pressed ? 0 : this.sincePress + 1;

    if (this.sincePress <= toSteps(KING.jumpBuffer) && this.sinceGround <= toSteps(KING.coyoteTime)) {
      this.sinceGround = Infinity;
      this.sincePress = Infinity;
      this.canCut = true;

      return 'start';
    }

    if (this.canCut && !button.held) {
      this.canCut = false;

      return 'cut';
    }

    return null;
  }

  reset(): void {
    this.sinceGround = Infinity;
    this.sincePress = Infinity;
    this.canCut = false;
  }
}

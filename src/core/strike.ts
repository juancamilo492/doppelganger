import { KING } from '../config/balance';
import type { ButtonState } from './actions';
import { toSteps } from './steps';

/** A quién alcanza el golpe en este paso, del más cercano al más lejano. */
export interface StrikeReach {
  /** Alguien está por golpear al rey. */
  attacker: { id: string; tryDeflect(): boolean } | null;
  standing: readonly string[];
  fallen: readonly string[];
}

export type StrikeResult =
  | { type: 'none' }
  /** Golpe al aire o desvío a destiempo. */
  | { type: 'miss' }
  | { type: 'deflect' | 'wound' | 'kill'; target: string };

/** Un solo botón que hiere, desvía o mata según lo que haya cerca. Se llama una vez por paso. */
export class StrikeControl {
  private holdTarget: string | null = null;
  private holdSteps = 0;

  /** Persona a la que se está por matar y cuánto falta, de 0 a 1. */
  get hold(): { target: string; progress: number } | null {
    return this.holdTarget === null
      ? null
      : { target: this.holdTarget, progress: this.holdSteps / toSteps(KING.killHold) };
  }

  step(button: ButtonState, reach: StrikeReach): StrikeResult {
    if (button.pressed) {
      return this.press(reach);
    }
    if (this.holdTarget === null) {
      return { type: 'none' };
    }
    if (!button.held || !reach.fallen.includes(this.holdTarget)) {
      this.cancelHold();
      return { type: 'none' };
    }

    this.holdSteps += 1;
    if (this.holdSteps < toSteps(KING.killHold)) {
      return { type: 'none' };
    }

    const target = this.holdTarget;
    this.cancelHold();
    return { type: 'kill', target };
  }

  cancelHold(): void {
    this.holdTarget = null;
    this.holdSteps = 0;
  }

  private press({ attacker, standing, fallen }: StrikeReach): StrikeResult {
    this.cancelHold();

    // Defenderse nunca hiere: con un ataque encima, el golpe solo puede desviar.
    if (attacker) {
      return attacker.tryDeflect() ? { type: 'deflect', target: attacker.id } : { type: 'miss' };
    }

    const [nearestStanding] = standing;
    if (nearestStanding !== undefined) {
      return { type: 'wound', target: nearestStanding };
    }

    // Matar empieza con un toque nuevo sobre alguien que ya estaba caído. Seguir oprimiendo tras herir no cuenta.
    const [nearestFallen] = fallen;
    if (nearestFallen !== undefined) {
      this.holdTarget = nearestFallen;
      return { type: 'none' };
    }

    return { type: 'miss' };
  }
}

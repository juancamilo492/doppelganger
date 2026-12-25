import { KING } from '../config/balance';
import { toSteps } from './steps';

export class Health {
  private current: number = KING.hearts;
  private protectedSteps = 0;

  get hearts(): number {
    return this.current;
  }

  get invulnerable(): boolean {
    return this.protectedSteps > 0;
  }

  step(): void {
    this.protectedSteps = Math.max(0, this.protectedSteps - 1);
  }

  /** Devuelve `false` si el golpe no hizo nada. */
  hit(): boolean {
    if (this.invulnerable || this.current === 0) {
      return false;
    }
    this.current -= 1;
    this.protectedSteps = toSteps(KING.invulnerableTime);
    return true;
  }

  reset(): void {
    this.current = KING.hearts;
    this.protectedSteps = 0;
  }
}

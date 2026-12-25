import { DEFLECT } from '../config/balance';
import { toSteps } from './steps';

export type AttackPhase = 'rest' | 'windup' | 'recover' | 'stunned';

/**
 * Un ataque que se anuncia, golpea y descansa. Sirve para cualquier atacante:
 * no sabe quién lo lanza ni cómo se mueve.
 */
export class Attack {
  private current: AttackPhase = 'rest';
  private elapsed = 0;
  private deflectTried = false;

  constructor(private readonly times: { windup: number; recover: number }) {}

  get phase(): AttackPhase {
    return this.current;
  }

  /** Avanza un paso. Devuelve `true` en el momento del impacto. */
  step(targetInReach: boolean): boolean {
    if (this.current === 'rest') {
      if (targetInReach) {
        this.enter('windup');
        this.deflectTried = false;
      }
      return false;
    }

    this.elapsed += 1;

    if (this.current === 'windup') {
      if (this.elapsed < toSteps(this.times.windup)) {
        return false;
      }
      this.enter('recover');
      return true;
    }

    if (this.elapsed >= toSteps(this.current === 'stunned' ? DEFLECT.stun : this.times.recover)) {
      this.enter('rest');
    }
    return false;
  }

  /** Solo hay un intento por ataque: oprimir muchas veces no garantiza el desvío. */
  tryDeflect(): boolean {
    if (this.current !== 'windup' || this.deflectTried) {
      return false;
    }
    this.deflectTried = true;

    if (toSteps(this.times.windup) - this.elapsed > toSteps(DEFLECT.window)) {
      return false;
    }
    this.enter('stunned');
    return true;
  }

  reset(): void {
    this.enter('rest');
    this.deflectTried = false;
  }

  private enter(phase: AttackPhase): void {
    this.current = phase;
    this.elapsed = 0;
  }
}

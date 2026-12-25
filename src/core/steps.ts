import { PHYSICS } from '../config/balance';

/** El tiempo del juego se cuenta en pasos de la física: es exacto e igual en cualquier pantalla. */
export function toSteps(seconds: number): number {
  return Math.round(seconds * PHYSICS.stepsPerSecond);
}

export const STEP_SECONDS = 1 / PHYSICS.stepsPerSecond;

/** Convierte el tiempo real de cada cuadro en pasos completos. */
export class StepClock {
  private pending = 0;

  advance(milliseconds: number): number {
    this.pending += (milliseconds / 1000) * PHYSICS.stepsPerSecond;
    // El margen evita perder un paso por redondeo, como al sumar tres tercios.
    const steps = Math.floor(this.pending + 1e-6);
    this.pending = Math.max(0, this.pending - steps);

    return steps;
  }
}

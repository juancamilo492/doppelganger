import { IDOL } from '../config/balance';
import type { Point } from './flight';
import type { RecordedEvent } from './recording';
import { toSteps } from './steps';

/**
 * Cómo va cada persona en la fase del ídolo.
 * `waiting` está herida y con el reloj corriendo. `wounded` ya no se puede curar.
 */
export type Fate = 'untouched' | 'waiting' | 'healed' | 'wounded' | 'dead';

/** Lo peor que le pasó a alguien. No es un conteo: el juego no muestra puntaje. */
export type Outcome = 'safe' | 'wounded' | 'dead';

interface Patient {
  fate: Fate;
  clock: number;
  healing: number;
}

/**
 * Relojes, curación e interponerse. Se llama una vez por paso real, aunque el fantasma avance dos.
 * Lo que el rey hizo llega como eventos de la grabación.
 */
export class Healing {
  private readonly patients: ReadonlyMap<string, Patient>;
  private target: string | null = null;
  private shieldSpent = false;

  constructor(people: readonly string[]) {
    this.patients = new Map(people.map((id) => [id, { fate: 'untouched', clock: 0, healing: 0 }]));
  }

  /** A quién está curando el ídolo en este momento. */
  get healingTarget(): string | null {
    return this.target;
  }

  /** Ya se interpuso. Solo puede hacerlo una vez por nivel. */
  get cracked(): boolean {
    return this.shieldSpent;
  }

  /** No queda nadie por atender. */
  get settled(): boolean {
    return !this.fates.includes('waiting');
  }

  get outcome(): Outcome {
    if (this.fates.includes('dead')) {
      return 'dead';
    }
    return this.fates.includes('wounded') || this.fates.includes('waiting') ? 'wounded' : 'safe';
  }

  fate(id: string): Fate {
    return this.patient(id).fate;
  }

  /** Lo que le queda de reloj y lo que lleva de curación, de 0 a 1. */
  progress(id: string): { clock: number; healing: number } {
    const { clock, healing } = this.patient(id);

    return { clock: clock / toSteps(IDOL.woundClock), healing: healing / toSteps(IDOL.healTime) };
  }

  /**
   * El orden decide los empates a favor del jugador: primero cura, luego corre el reloj
   * y de último llega el golpe mortal.
   */
  step(idol: Point, people: Readonly<Record<string, Point>>, events: readonly RecordedEvent[]): void {
    for (const { type, target } of events) {
      if (type === 'wound' && target !== undefined) {
        this.wound(this.patient(target));
      }
    }

    this.aim(idol, people);
    for (const [id, patient] of this.patients) {
      if (patient.fate === 'waiting') {
        this.attend(patient, id === this.target);
      }
    }

    for (const { type, target } of events) {
      if (type === 'kill' && target !== undefined) {
        this.kill(target);
      }
    }
    if (this.target !== null && this.fate(this.target) !== 'waiting') {
      this.target = null;
    }
  }

  private get fates(): Fate[] {
    return [...this.patients.values()].map(({ fate }) => fate);
  }

  private wound(patient: Patient): void {
    if (patient.fate === 'untouched') {
      patient.fate = 'waiting';
      patient.clock = toSteps(IDOL.woundClock);
    }
  }

  /** Cura a una sola persona: sigue con la que ya empezó o escoge la más cercana. Alejarse cancela. */
  private aim(idol: Point, people: Readonly<Record<string, Point>>): void {
    const reachable = [...this.patients]
      .filter(([, { fate }]) => fate === 'waiting')
      .map(([id]) => ({ id, distance: distanceTo(idol, people[id]) }))
      .filter(({ distance }) => distance <= IDOL.healReach)
      .sort((a, b) => a.distance - b.distance);

    if (!reachable.some(({ id }) => id === this.target)) {
      this.target = reachable[0]?.id ?? null;
    }
  }

  private attend(patient: Patient, healing: boolean): void {
    patient.healing = healing ? patient.healing + 1 : 0;
    patient.clock -= 1;

    if (patient.healing >= toSteps(IDOL.healTime)) {
      patient.fate = 'healed';
    } else if (patient.clock <= 0) {
      patient.fate = 'wounded';
      patient.healing = 0;
    }
  }

  private kill(id: string): void {
    const patient = this.patient(id);

    // Quien ya fue curado está a salvo: el fantasma golpea al aire.
    if (patient.fate !== 'waiting' && patient.fate !== 'wounded') {
      return;
    }
    if (id === this.target && patient.fate === 'waiting' && !this.shieldSpent) {
      this.shieldSpent = true;
      patient.fate = 'healed';
    } else {
      patient.fate = 'dead';
    }
  }

  private patient(id: string): Patient {
    const patient = this.patients.get(id);
    if (!patient) {
      throw new Error(`"${id}" no está entre las personas del nivel`);
    }
    return patient;
  }
}

function distanceTo(from: Point, to: Point | undefined): number {
  return to ? Math.hypot(to.x - from.x, to.y - from.y) : Infinity;
}

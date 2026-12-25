import { IDOL, PHYSICS } from '../config/balance';
import { toSteps } from './steps';

export type Pose =
  | 'idle'
  | 'run'
  | 'air'
  | 'strike'
  | 'hold'
  | 'hurt'
  | 'calm'
  | 'tremble'
  | 'fallen'
  | 'dead'
  /** Nunca se graba: lo pone la fase del ídolo sobre lo grabado. */
  | 'healed'
  | 'windup'
  | 'recover'
  | 'stunned';

/** Cómo está un personaje en un paso. `x` e `y` son el centro de su cuerpo. */
export interface ActorFrame {
  x: number;
  y: number;
  facing: 1 | -1;
  pose: Pose;
}

export interface RecordedEvent {
  /** Paso en que ocurrió. */
  step: number;
  type: 'miss' | 'wound' | 'kill' | 'deflect' | 'hurt' | 'finish';
  /** A quién se golpeó, o quién golpeó al rey. */
  target?: string;
}

/** Son datos simples: se pueden guardar o enviar como JSON. */
export interface Recording {
  levelId: string;
  stepsPerSecond: number;
  steps: number;
  /** Un estado por paso para cada personaje. El rey es `king`. */
  actors: Record<string, ActorFrame[]>;
  events: RecordedEvent[];
}

export const KING_ID = 'king';

/** Graba un intento. Si el rey muere, se descarta y se empieza otro. */
export class Recorder {
  private readonly actors: Record<string, ActorFrame[]> = {};
  private readonly events: RecordedEvent[] = [];
  private steps = 0;

  constructor(private readonly levelId: string) {}

  /** Pasos guardados hasta ahora. */
  get length(): number {
    return this.steps;
  }

  /** Anota algo que ocurre en el paso que se está por guardar. */
  addEvent(type: RecordedEvent['type'], target?: string): void {
    this.events.push(target === undefined ? { step: this.steps, type } : { step: this.steps, type, target });
  }

  /** Guarda el estado de todos. Los personajes deben ser siempre los mismos. */
  capture(frames: Readonly<Record<string, ActorFrame>>): void {
    for (const [id, frame] of Object.entries(frames)) {
      const track = (this.actors[id] ??= []);
      if (track.length !== this.steps) {
        throw new Error(`Al recorrido de "${id}" le faltan pasos`);
      }
      track.push({ ...frame });
    }
    this.steps += 1;
  }

  finish(): Recording {
    return {
      levelId: this.levelId,
      stepsPerSecond: PHYSICS.stepsPerSecond,
      steps: this.steps,
      actors: this.actors,
      events: this.events,
    };
  }
}

/** Cuántos pasos avanza el fantasma por cada paso real. Un recorrido en paz se acorta si es largo. */
export function ghostPace({ steps, events }: Recording): number {
  const peaceful = !events.some(({ type }) => type === 'wound');

  return peaceful ? Math.max(IDOL.ghostSpeed, steps / toSteps(IDOL.peacefulTour)) : IDOL.ghostSpeed;
}

/** Recorre una grabación. La velocidad la pone quien llama: dos pasos por vez es el doble. */
export class RecordingPlayer {
  /** Puede quedar entre dos pasos, si la velocidad no es entera. */
  private position = 0;
  private current = 0;
  private nextEvent = 0;

  constructor(private readonly recording: Recording) {
    if (recording.steps === 0) {
      throw new Error('La grabación está vacía');
    }
  }

  get step(): number {
    return this.current;
  }

  get done(): boolean {
    return this.current === this.recording.steps - 1;
  }

  frame(actorId: string): ActorFrame {
    const frame = this.recording.actors[actorId]?.[this.current];
    if (!frame) {
      throw new Error(`"${actorId}" no está en la grabación`);
    }
    return frame;
  }

  /** Avanza y devuelve lo que ocurrió hasta ahí, una sola vez cada evento, aunque se salten pasos. */
  advance(steps: number): RecordedEvent[] {
    this.position = Math.min(this.position + steps, this.recording.steps - 1);
    // El margen evita perder un paso por redondeo.
    this.current = Math.floor(this.position + 1e-6);

    const from = this.nextEvent;
    const { events } = this.recording;
    while (this.nextEvent < events.length && events[this.nextEvent]!.step <= this.current) {
      this.nextEvent += 1;
    }
    return events.slice(from, this.nextEvent);
  }
}

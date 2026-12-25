import { describe, expect, it } from 'vitest';
import { IDOL } from '../../src/config/balance';
import type { Point } from '../../src/core/flight';
import { Healing } from '../../src/core/healing';
import type { RecordedEvent } from '../../src/core/recording';
import { toSteps } from '../../src/core/steps';

const HEAL = toSteps(IDOL.healTime);
const CLOCK = toSteps(IDOL.woundClock);
const FAR: Point = { x: 1000, y: 0 };
/** `ana` y `beto` están juntos: el ídolo alcanza a los dos desde el medio. */
const PEOPLE = { ana: { x: 0, y: 0 }, beto: { x: 30, y: 0 }, carla: { x: 300, y: 0 } };
const BESIDE = PEOPLE.ana;

const event = (type: RecordedEvent['type'], target: string): RecordedEvent => ({ step: 0, type, target });
const wound = (target: string): RecordedEvent => event('wound', target);
const kill = (target: string): RecordedEvent => event('kill', target);

function start() {
  const healing = new Healing(Object.keys(PEOPLE));
  return {
    healing,
    /** Avanza varios pasos. Los eventos llegan en el primero. */
    run(steps: number, idol: Point, ...events: RecordedEvent[]): void {
      for (let step = 0; step < steps; step += 1) {
        healing.step(idol, PEOPLE, step === 0 ? events : []);
      }
    },
  };
}

describe('reloj y curación', () => {
  it('cura al completar 1 segundo a su lado, ni un paso antes', () => {
    const { healing, run } = start();
    run(HEAL - 1, BESIDE, wound('ana'));
    expect(healing.fate('ana')).toBe('waiting');
    expect(healing.healingTarget).toBe('ana');

    run(1, BESIDE);
    expect(healing.fate('ana')).toBe('healed');
    expect(healing.healingTarget).toBeNull();
    expect([healing.settled, healing.outcome, healing.cracked]).toEqual([true, 'safe', false]);
  });

  it('sin ayuda, queda herido cuando se acaba el reloj', () => {
    const { healing, run } = start();
    run(CLOCK - 1, FAR, wound('ana'));
    expect(healing.settled).toBe(false);

    run(1, FAR);
    expect(healing.fate('ana')).toBe('wounded');
    expect([healing.settled, healing.outcome]).toEqual([true, 'wounded']);
  });

  it('la curación debe terminar antes que el reloj, y el empate es del jugador', () => {
    const justInTime = start();
    justInTime.run(CLOCK - HEAL, FAR, wound('ana'));
    justInTime.run(HEAL, BESIDE);
    expect(justInTime.healing.fate('ana')).toBe('healed');

    const late = start();
    late.run(CLOCK - HEAL + 1, FAR, wound('ana'));
    late.run(HEAL, BESIDE);
    expect(late.healing.fate('ana')).toBe('wounded');
  });

  it('ya no se puede curar a quien se le acabó el reloj', () => {
    const { healing, run } = start();
    run(CLOCK, FAR, wound('ana'));
    run(HEAL * 2, BESIDE);

    expect(healing.fate('ana')).toBe('wounded');
    expect(healing.healingTarget).toBeNull();
  });

  it('alejarse cancela y hay que empezar de nuevo', () => {
    const { healing, run } = start();
    run(HEAL - 1, BESIDE, wound('ana'));
    run(1, FAR);
    expect(healing.progress('ana').healing).toBe(0);

    run(HEAL - 1, BESIDE);
    expect(healing.fate('ana')).toBe('waiting');
    run(1, BESIDE);
    expect(healing.fate('ana')).toBe('healed');
  });

  it('cura a uno a la vez, y no cambia de persona a medio camino', () => {
    const { healing, run } = start();
    const nearAna = { x: 10, y: 0 };
    const nearBeto = { x: 20, y: 0 };
    run(5, nearAna, wound('ana'), wound('beto'));
    expect(healing.healingTarget).toBe('ana');

    run(HEAL - 5, nearBeto);
    expect([healing.fate('ana'), healing.fate('beto')]).toEqual(['healed', 'waiting']);
    expect(healing.progress('beto').healing).toBe(0);

    run(1, nearBeto);
    expect(healing.healingTarget).toBe('beto');
  });

  it('a quien nadie hirió no le pasa nada', () => {
    const { healing, run } = start();
    run(CLOCK * 2, BESIDE);

    expect(healing.fate('ana')).toBe('untouched');
    expect([healing.settled, healing.outcome]).toEqual([true, 'safe']);
  });
});

describe('golpe mortal', () => {
  it('sin el ídolo al lado, muere en ese momento', () => {
    const { healing, run } = start();
    run(30, FAR, wound('ana'));
    run(1, FAR, kill('ana'));

    expect([healing.fate('ana'), healing.outcome, healing.cracked]).toEqual(['dead', 'dead', false]);
  });

  it('también muere quien ya había quedado herido, aunque el ídolo llegue a su lado', () => {
    const { healing, run } = start();
    run(CLOCK, FAR, wound('ana'));
    run(1, BESIDE, kill('ana'));

    expect(healing.fate('ana')).toBe('dead');
    expect(healing.cracked).toBe(false);
  });

  it('curar justo antes lo salva sin gastar la protección, incluso en el mismo paso', () => {
    const before = start();
    before.run(HEAL, BESIDE, wound('ana'));
    before.run(1, BESIDE, kill('ana'));
    expect([before.healing.fate('ana'), before.healing.cracked]).toEqual(['healed', false]);

    const same = start();
    same.run(HEAL - 1, BESIDE, wound('ana'));
    same.run(1, BESIDE, kill('ana'));
    expect([same.healing.fate('ana'), same.healing.cracked]).toEqual(['healed', false]);
  });

  it('un paso antes de terminar de curar, el ídolo se interpone y queda agrietado', () => {
    const { healing, run } = start();
    run(HEAL - 2, BESIDE, wound('ana'));
    run(1, BESIDE, kill('ana'));

    expect([healing.fate('ana'), healing.cracked, healing.outcome]).toEqual(['healed', true, 'safe']);
    expect(healing.settled).toBe(true);
  });

  it('solo se interpone una vez por nivel', () => {
    const { healing, run } = start();
    run(10, BESIDE, wound('ana'));
    run(1, BESIDE, kill('ana'));
    run(10, PEOPLE.carla, wound('carla'));
    run(1, PEOPLE.carla, kill('carla'));

    expect([healing.fate('ana'), healing.fate('carla')]).toEqual(['healed', 'dead']);
    expect(healing.outcome).toBe('dead');
    expect(healing.healingTarget).toBeNull();
  });

  it('agrietado todavía puede curar', () => {
    const { healing, run } = start();
    run(10, BESIDE, wound('ana'));
    run(1, BESIDE, kill('ana'));
    run(HEAL, PEOPLE.carla, wound('carla'));

    expect(healing.fate('carla')).toBe('healed');
  });

  it('no protege a otro que esté al lado mientras cura a alguien más', () => {
    const { healing, run } = start();
    run(10, { x: 10, y: 0 }, wound('ana'), wound('beto'));
    run(1, { x: 10, y: 0 }, kill('beto'));

    expect(healing.fate('beto')).toBe('dead');
    expect(healing.cracked).toBe(false);
    expect(healing.healingTarget).toBe('ana');
  });
});

describe('cierre', () => {
  it('dice lo peor que pasó', () => {
    const { healing, run } = start();
    run(HEAL, BESIDE, wound('ana'), wound('carla'));
    expect(healing.outcome).toBe('wounded');
    run(1, FAR, kill('carla'));
    expect(healing.outcome).toBe('dead');
  });
});

import { describe, expect, it } from 'vitest';
import { DEFLECT, DUMMY, KING } from '../../src/config/balance';
import { Attack } from '../../src/core/attack';
import { overlaps, strikeBox } from '../../src/core/boxes';
import { Health } from '../../src/core/health';
import { PersonState } from '../../src/core/person';
import { toSteps } from '../../src/core/steps';
import { StrikeControl, type StrikeReach } from '../../src/core/strike';

const up = { pressed: false, held: false };
const press = { pressed: true, held: true };
const held = { pressed: false, held: true };
const reach = (parts: Partial<StrikeReach> = {}): StrikeReach => ({ attacker: null, standing: [], fallen: [], ...parts });

const killSteps = toSteps(KING.killHold);
const windup = toSteps(DUMMY.windup);

describe('StrikeControl', () => {
  it('un toque hiere al más cercano', () => {
    expect(new StrikeControl().step(press, reach({ standing: ['a', 'b'] }))).toEqual({ type: 'wound', target: 'a' });
  });

  it('sin nadie cerca, golpea al aire', () => {
    expect(new StrikeControl().step(press, reach())).toEqual({ type: 'miss' });
  });

  it('seguir oprimiendo después de herir no mata', () => {
    const strike = new StrikeControl();
    strike.step(press, reach({ standing: ['a'] }));

    for (let i = 0; i < killSteps * 3; i += 1) {
      expect(strike.step(held, reach({ fallen: ['a'] }))).toEqual({ type: 'none' });
    }
  });

  it('un toque nuevo, mantenido 0,6 s junto al caído, mata', () => {
    const strike = new StrikeControl();
    const fallen = reach({ fallen: ['a'] });
    strike.step(press, fallen);
    for (let i = 1; i < killSteps; i += 1) {
      expect(strike.step(held, fallen)).toEqual({ type: 'none' });
    }
    expect(strike.hold?.progress).toBeCloseTo(1 - 1 / killSteps);
    expect(strike.step(held, fallen)).toEqual({ type: 'kill', target: 'a' });
    expect(strike.hold).toBeNull();
  });

  it.each([
    ['soltar', up, reach({ fallen: ['a'] })],
    ['alejarse', held, reach()],
    ['quedar junto a otro caído', held, reach({ fallen: ['b'] })],
  ])('%s cancela y hay que volver a empezar', (_case, button, where) => {
    const strike = new StrikeControl();
    strike.step(press, reach({ fallen: ['a'] }));
    strike.step(held, reach({ fallen: ['a'] }));
    strike.step(button, where);

    expect(strike.hold).toBeNull();
    for (let i = 0; i < killSteps * 2; i += 1) {
      expect(strike.step(held, reach({ fallen: ['a'] }))).toEqual({ type: 'none' });
    }
  });

  it('si hay alguien de pie y un caído, hiere y no empieza a matar', () => {
    const strike = new StrikeControl();
    expect(strike.step(press, reach({ standing: ['b'], fallen: ['a'] }))).toEqual({ type: 'wound', target: 'b' });
    expect(strike.hold).toBeNull();
  });

  it('con un ataque encima desvía o falla, pero nunca hiere', () => {
    const near = { standing: ['a'], fallen: ['b'] };
    const works = reach({ ...near, attacker: { id: 'x', tryDeflect: () => true } });
    const fails = reach({ ...near, attacker: { id: 'x', tryDeflect: () => false } });

    expect(new StrikeControl().step(press, works)).toEqual({ type: 'deflect', target: 'x' });
    expect(new StrikeControl().step(press, fails)).toEqual({ type: 'miss' });
  });
});

describe('Attack', () => {
  const window = toSteps(DEFLECT.window);

  /** Un ataque al que le faltan `remaining` pasos para el impacto. */
  function almost(remaining: number): Attack {
    const attack = new Attack(DUMMY);
    attack.step(true);
    for (let i = 0; i < windup - remaining; i += 1) {
      expect(attack.step(true)).toBe(false);
    }
    return attack;
  }

  it('se anuncia al menos 0,4 s y golpea una vez', () => {
    expect(DUMMY.windup).toBeGreaterThanOrEqual(0.4);
    const attack = almost(1);
    expect(attack.phase).toBe('windup');
    expect(attack.step(true)).toBe(true);
    expect(attack.step(true)).toBe(false);
  });

  it('no empieza si no hay nadie a su alcance', () => {
    const attack = new Attack(DUMMY);
    attack.step(false);
    expect(attack.phase).toBe('rest');
  });

  it('se desvía dentro de la ventana y queda aturdido 1,5 s', () => {
    const attack = almost(window);
    expect(attack.tryDeflect()).toBe(true);
    for (let i = 1; i < toSteps(DEFLECT.stun); i += 1) {
      expect(attack.step(true)).toBe(false);
      expect(attack.phase).toBe('stunned');
    }
    attack.step(true);
    expect(attack.phase).toBe('rest');
  });

  it('antes de la ventana falla, y ese ataque ya no se puede desviar', () => {
    const attack = almost(window + 1);
    expect(attack.tryDeflect()).toBe(false);
    attack.step(true);
    expect(attack.tryDeflect()).toBe(false);
  });

  it('después de un intento fallido, el siguiente ataque sí se puede desviar', () => {
    const attack = almost(window + 1);
    attack.tryDeflect();
    while (attack.phase !== 'rest') {
      attack.step(false);
    }
    attack.step(true);
    for (let i = 0; i < windup - 1; i += 1) {
      attack.step(true);
    }
    expect(attack.tryDeflect()).toBe(true);
  });
});

describe('PersonState', () => {
  it('pasa de pie a caído y de caído a muerto, en ese orden', () => {
    const person = new PersonState();
    expect(person.kill()).toBe(false);
    expect(person.wound()).toBe(true);
    expect(person.wound()).toBe(false);
    expect(person.condition).toBe('fallen');
    expect(person.kill()).toBe(true);
    expect(person.kill()).toBe(false);
    expect(person.condition).toBe('dead');
  });
});

describe('Health', () => {
  it('tras un golpe no recibe otro durante 1,5 s', () => {
    const health = new Health();
    expect(health.hit()).toBe(true);
    for (let i = 0; i < toSteps(KING.invulnerableTime) - 1; i += 1) {
      health.step();
      expect(health.hit()).toBe(false);
    }
    health.step();
    expect(health.hit()).toBe(true);
    expect(health.hearts).toBe(KING.hearts - 2);
  });
});

describe('strikeBox', () => {
  const body = { x: 100, y: 0, width: 12, height: 24 };
  const at = (x: number) => ({ x, y: 0, width: 12, height: 24 });

  it('alcanza hacia donde mira y no hacia atrás', () => {
    expect(overlaps(strikeBox(body, 1, 20), at(125))).toBe(true);
    expect(overlaps(strikeBox(body, 1, 20), at(80))).toBe(false);
    expect(overlaps(strikeBox(body, -1, 20), at(80))).toBe(true);
    expect(overlaps(strikeBox(body, -1, 20), at(125))).toBe(false);
  });
});

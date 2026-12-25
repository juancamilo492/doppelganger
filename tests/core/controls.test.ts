import { describe, expect, it } from 'vitest';
import { KING, TOUCH } from '../../src/config/balance';
import { ActionButton } from '../../src/core/actions';
import { JumpControl, jumpMotion } from '../../src/core/jump';
import { STEP_SECONDS, StepClock, toSteps } from '../../src/core/steps';
import { Stick, buttonCenter, touchRole } from '../../src/core/touch';

const up = { pressed: false, held: false };
const tap = { pressed: true, held: false };
const press = { pressed: true, held: true };
const held = { pressed: false, held: true };

describe('ActionButton', () => {
  it('no pierde un toque más corto que un paso', () => {
    const button = new ActionButton();
    button.press('dedo');
    button.release('dedo');

    expect(button.read()).toEqual({ pressed: true, held: false });
    expect(button.read()).toEqual(up);
  });

  it('sigue oprimido hasta soltar todas las fuentes', () => {
    const button = new ActionButton();
    button.press('tecla');
    button.press('dedo');
    button.release('tecla');

    expect(button.read().held).toBe(true);
    button.release('dedo');
    expect(button.read().held).toBe(false);
  });

  it('la repetición del teclado no cuenta como otro toque', () => {
    const button = new ActionButton();
    button.press('tecla');
    button.read();
    button.press('tecla');

    expect(button.read()).toEqual(held);
  });

  it('al pausar olvida todo', () => {
    const button = new ActionButton();
    button.press('dedo');
    button.releaseAll();

    expect(button.read()).toEqual(up);
  });
});

describe('JumpControl', () => {
  const coyote = toSteps(KING.coyoteTime);
  const buffer = toSteps(KING.jumpBuffer);

  function wait(jump: JumpControl, steps: number): void {
    for (let i = 0; i < steps; i += 1) {
      expect(jump.step(false, up)).toBeNull();
    }
  }

  it('salta desde el suelo y no en el aire', () => {
    const jump = new JumpControl();
    expect(jump.step(false, press)).toBeNull();
    jump.reset();
    expect(jump.step(true, press)).toBe('start');
    expect(jump.step(false, held)).toBeNull();
    expect(jump.step(false, press)).toBeNull();
  });

  it('coyote time: alcanza a saltar justo después del borde, y no más tarde', () => {
    const onTime = new JumpControl();
    onTime.step(true, up);
    wait(onTime, coyote - 1);
    expect(onTime.step(false, press)).toBe('start');

    const late = new JumpControl();
    late.step(true, up);
    wait(late, coyote);
    expect(late.step(false, press)).toBeNull();
  });

  it('jump buffer: recuerda el toque un momento antes de caer, y no más', () => {
    const onTime = new JumpControl();
    onTime.step(false, tap);
    wait(onTime, buffer - 1);
    expect(onTime.step(true, up)).toBe('start');

    const late = new JumpControl();
    late.step(false, tap);
    wait(late, buffer);
    expect(late.step(true, up)).toBeNull();
  });

  it('salto variable: soltar corta el salto una sola vez', () => {
    const jump = new JumpControl();
    jump.step(true, press);
    expect(jump.step(false, held)).toBeNull();
    expect(jump.step(false, up)).toBe('cut');
    expect(jump.step(false, up)).toBeNull();
  });
});

describe('jumpMotion', () => {
  it('con la física por pasos llega a la altura y dura lo pedido', () => {
    const { gravity, speed } = jumpMotion(56, 0.7);
    let y = 0;
    let velocity = speed;
    let highest = 0;
    let steps = 0;
    do {
      velocity -= gravity * STEP_SECONDS;
      y += velocity * STEP_SECONDS;
      highest = Math.max(highest, y);
      steps += 1;
    } while (y > 1e-6);

    expect(highest).toBeCloseTo(56, 6);
    expect(steps).toBe(42);
  });
});

describe('StepClock', () => {
  it.each([60, 90, 120, 144])('a %i Hz da 60 pasos por segundo', (hertz) => {
    const clock = new StepClock();
    let steps = 0;
    for (let i = 0; i < hertz; i += 1) {
      steps += clock.advance(1000 / hertz);
    }
    expect(steps).toBe(60);
  });
});

describe('táctil', () => {
  const screen = { width: 585, height: 270 };

  it('la mitad izquierda mueve y los botones están a la derecha', () => {
    expect(touchRole({ x: 100, y: 40 }, screen)).toBe('stick');
    expect(touchRole(buttonCenter('jump', screen), screen)).toBe('jump');
    expect(touchRole(buttonCenter('strike', screen), screen)).toBe('strike');
    expect(touchRole({ x: 400, y: 40 }, screen)).toBeNull();
  });

  it('el botón responde también un poco por fuera del dibujo', () => {
    const jump = buttonCenter('jump', screen);
    expect(touchRole({ x: jump.x, y: jump.y - TOUCH.jump.radius - 10 }, screen)).toBe('jump');
  });

  it('los botones caben en la pantalla más angosta', () => {
    const base = { width: 480, height: 270 };
    expect(buttonCenter('strike', base).x - TOUCH.strike.radius).toBeGreaterThan(base.width / 2);
  });

  it('la palanca tiene zona muerta y cambia de dirección sin recorrer todo de vuelta', () => {
    const stick = new Stick(100);
    expect(stick.move(103)).toBe(0);
    expect(stick.move(110)).toBe(1);
    expect(stick.move(200)).toBe(1);
    expect(stick.move(200 - TOUCH.stickRadius - TOUCH.stickDeadZone)).toBe(-1);
  });
});

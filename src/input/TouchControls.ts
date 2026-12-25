import Phaser from 'phaser';
import { TOUCH } from '../config/balance';
import { TEXTS } from '../config/texts';
import type { ActionButton } from '../core/actions';
import { buttonCenter, Stick, touchRole, type TouchRole } from '../core/touch';

const DEPTH = 1000;
const IDLE_ALPHA = 0.3;
const PRESSED_ALPHA = 0.6;

interface ButtonDrawing {
  circle: Phaser.GameObjects.Arc;
  label: Phaser.GameObjects.Text;
}

interface Finger {
  pointer: Phaser.Input.Pointer;
  role: TouchRole;
  source: string;
}

/** Palanca bajo el pulgar izquierdo y dos botones a la derecha. Cada dedo conserva su papel hasta levantarse. */
export class TouchControls {
  private readonly fingers = new Map<number, Finger>();
  private readonly layer: Phaser.GameObjects.Container;
  private readonly drawings: Record<'jump' | 'strike', ButtonDrawing>;
  private readonly base: Phaser.GameObjects.Arc;
  private readonly knob: Phaser.GameObjects.Arc;
  private stick: Stick | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly buttons: Record<'jump' | 'strike', ActionButton>,
  ) {
    this.base = scene.add.circle(0, 0, TOUCH.stickRadius, 0xffffff, 0.15).setVisible(false);
    this.knob = scene.add.circle(0, 0, TOUCH.stickRadius / 2, 0xffffff, 0.4).setVisible(false);
    this.drawings = {
      jump: this.drawButton(TOUCH.jump.radius, TEXTS.jumpButton),
      strike: this.drawButton(TOUCH.strike.radius, TEXTS.strikeButton),
    };
    this.layer = scene.add
      .container(0, 0, [
        this.base,
        this.knob,
        ...Object.values(this.drawings).flatMap(({ circle, label }) => [circle, label]),
      ])
      .setDepth(DEPTH)
      .setScrollFactor(0, 0, true)
      .setVisible(scene.sys.game.device.input.touch);
    this.layout();

    scene.input.on(Phaser.Input.Events.POINTER_DOWN, this.onDown, this);
    scene.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
  }

  hide(): void {
    this.layer.setVisible(false);
  }

  /**
   * Lee los dedos y devuelve la dirección. Se consulta el estado de cada dedo en vez de esperar el evento
   * de soltar: así también se nota cuando el sistema cancela el toque.
   */
  read(): -1 | 0 | 1 {
    let moveX: -1 | 0 | 1 = 0;

    for (const finger of [...this.fingers.values()]) {
      if (!finger.pointer.isDown) {
        this.lift(finger);
      } else if (finger.role === 'stick' && this.stick) {
        moveX = this.stick.move(finger.pointer.x);
        this.base.setX(this.stick.x);
        this.knob.setX(finger.pointer.x);
      }
    }
    return moveX;
  }

  releaseAll(): void {
    for (const finger of [...this.fingers.values()]) {
      this.lift(finger);
    }
  }

  private onDown(pointer: Phaser.Input.Pointer): void {
    if (!pointer.wasTouch) {
      return;
    }
    this.layer.setVisible(true);

    // Phaser reutiliza los punteros: este pudo soltarse y volver a tocar antes de la última lectura.
    const previous = this.fingers.get(pointer.id);
    if (previous) {
      this.lift(previous);
    }

    const role = touchRole(pointer, this.scene.scale);
    if (!role || (role === 'stick' && this.stick)) {
      return;
    }

    const finger = { pointer, role, source: `touch-${pointer.id}` };
    this.fingers.set(pointer.id, finger);
    if (role === 'stick') {
      this.stick = new Stick(pointer.x);
      this.base.setPosition(pointer.x, pointer.y).setVisible(true);
      this.knob.setPosition(pointer.x, pointer.y).setVisible(true);
    } else {
      this.buttons[role].press(finger.source);
      this.drawings[role].circle.setAlpha(PRESSED_ALPHA);
    }
  }

  private lift({ pointer, role, source }: Finger): void {
    this.fingers.delete(pointer.id);
    if (role === 'stick') {
      this.stick = null;
      this.base.setVisible(false);
      this.knob.setVisible(false);
    } else {
      this.buttons[role].release(source);
      this.drawings[role].circle.setAlpha(IDLE_ALPHA);
    }
  }

  private drawButton(radius: number, text: string): ButtonDrawing {
    return {
      circle: this.scene.add.circle(0, 0, radius, 0xffffff).setAlpha(IDLE_ALPHA),
      label: this.scene.add
        .text(0, 0, text, { fontFamily: 'sans-serif', fontSize: 10, color: '#ffffff', fontStyle: 'bold' })
        .setStroke('#1b1326', 3)
        .setOrigin(0.5),
    };
  }

  private layout(): void {
    for (const button of ['jump', 'strike'] as const) {
      const { x, y } = buttonCenter(button, this.scene.scale);
      this.drawings[button].circle.setPosition(x, y);
      this.drawings[button].label.setPosition(x, y);
    }
  }
}

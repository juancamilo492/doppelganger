import Phaser from 'phaser';
import { IDOL } from '../config/balance';
import { ActionButton } from '../core/actions';
import type { Point } from '../core/flight';

const KEYS = {
  left: ['A', 'LEFT'],
  right: ['D', 'RIGHT'],
  up: ['W', 'UP'],
  down: ['S', 'DOWN'],
} as const;

/** Convierte dedo, mouse o teclado en el punto del nivel hacia donde vuela el ídolo. */
export class IdolInput {
  private readonly keys: Record<keyof typeof KEYS, ActionButton>;
  private pointer: Phaser.Input.Pointer | null = null;

  constructor(private readonly scene: Phaser.Scene) {
    this.keys = {
      left: this.bindKeys(KEYS.left),
      right: this.bindKeys(KEYS.right),
      up: this.bindKeys(KEYS.up),
      down: this.bindKeys(KEYS.down),
    };

    // Un dedo que venía apoyado desde la fase del rey no cuenta: hay que volver a tocar.
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      this.pointer = pointer;
    });
    scene.input.on(Phaser.Input.Events.POINTER_MOVE, (pointer: Phaser.Input.Pointer) => {
      if (!pointer.wasTouch) {
        this.pointer = pointer;
      }
    });
    scene.events.on(Phaser.Scenes.Events.PAUSE, this.releaseAll, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.PAUSE, this.releaseAll, this);
    });
  }

  /** Hacia dónde ir, o `null` para quedarse quieto. Se llama una vez por paso. */
  target(from: Point): Point | null {
    const held = {
      left: this.keys.left.read().held,
      right: this.keys.right.read().held,
      up: this.keys.up.read().held,
      down: this.keys.down.read().held,
    };
    const x = Number(held.right) - Number(held.left);
    const y = Number(held.down) - Number(held.up);
    if (x !== 0 || y !== 0) {
      // El mouse quieto no le quita el control al teclado. Vuelve a mandar cuando se mueve.
      this.pointer = null;
      return { x: from.x + x * IDOL.speed, y: from.y + y * IDOL.speed };
    }

    if (this.pointer?.wasTouch && !this.pointer.isDown) {
      this.pointer = null;
    }
    if (!this.pointer) {
      return null;
    }
    const point = this.scene.cameras.main.getWorldPoint(this.pointer.x, this.pointer.y);
    return { x: point.x, y: point.y - (this.pointer.wasTouch ? IDOL.fingerOffset : 0) };
  }

  private releaseAll(): void {
    this.pointer = null;
    for (const button of Object.values(this.keys)) {
      button.releaseAll();
    }
  }

  private bindKeys(names: readonly string[]): ActionButton {
    const button = new ActionButton();
    for (const name of names) {
      const key = this.scene.input.keyboard?.addKey(name);
      key?.on(Phaser.Input.Keyboard.Events.DOWN, (_key: Phaser.Input.Keyboard.Key, event: KeyboardEvent) => {
        // Quien llegó corriendo a la fogata todavía tiene la tecla oprimida.
        if (!event.repeat) {
          button.press(name);
        }
      });
      key?.on(Phaser.Input.Keyboard.Events.UP, () => button.release(name));
    }
    return button;
  }
}

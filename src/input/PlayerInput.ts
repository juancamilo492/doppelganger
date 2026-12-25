import Phaser from 'phaser';
import { ActionButton, type Actions } from '../core/actions';
import { TouchControls } from './TouchControls';

/** Reúne teclado, mouse y táctil en acciones. El resto del juego no sabe cuál se usó. */
export class PlayerInput {
  private readonly left = new ActionButton();
  private readonly right = new ActionButton();
  private readonly jump = new ActionButton();
  private readonly strike = new ActionButton();
  private readonly touch: TouchControls;

  constructor(private readonly scene: Phaser.Scene) {
    this.touch = new TouchControls(scene, { jump: this.jump, strike: this.strike });

    this.bindKeys(['A', 'LEFT'], this.left);
    this.bindKeys(['D', 'RIGHT'], this.right);
    this.bindKeys(['SPACE'], this.jump);
    this.bindKeys(['J'], this.strike);

    scene.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) => {
      if (!pointer.wasTouch && pointer.leftButtonDown()) {
        this.strike.press('mouse');
      }
    });

    // Al pausar se suelta todo. Si no, el rey seguiría corriendo solo al volver.
    scene.events.on(Phaser.Scenes.Events.PAUSE, this.releaseAll, this);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off(Phaser.Scenes.Events.PAUSE, this.releaseAll, this);
    });
  }

  /** Se llama una vez por paso de la física. */
  read(): Actions {
    if (!this.scene.input.mousePointer.leftButtonDown()) {
      this.strike.release('mouse');
    }
    const touchX = this.touch.read();
    const keysX = Number(this.right.read().held) - Number(this.left.read().held);

    return {
      moveX: touchX || (keysX as -1 | 0 | 1),
      jump: this.jump.read(),
      strike: this.strike.read(),
    };
  }

  private releaseAll(): void {
    this.touch.releaseAll();
    for (const button of [this.left, this.right, this.jump, this.strike]) {
      button.releaseAll();
    }
  }

  private bindKeys(names: string[], button: ActionButton): void {
    for (const name of names) {
      const key = this.scene.input.keyboard?.addKey(name);
      key?.on(Phaser.Input.Keyboard.Events.DOWN, () => {
        button.press(name);
        this.touch.hide();
      });
      key?.on(Phaser.Input.Keyboard.Events.UP, () => button.release(name));
    }
  }
}

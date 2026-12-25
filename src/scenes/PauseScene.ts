import Phaser from 'phaser';
import { TEXTS } from '../config/texts';
import { PALETTE } from '../views/palette';
import { SCENES } from './keys';

interface PauseData {
  /** Escena que se detuvo y a la que hay que volver. */
  paused: string;
}

/** Aparece encima cuando el juego se interrumpe. Solo sigue cuando el jugador toca. */
export class PauseScene extends Phaser.Scene {
  private shade!: Phaser.GameObjects.Rectangle;
  private message!: Phaser.GameObjects.Text;

  constructor() {
    super(SCENES.pause);
  }

  create({ paused }: PauseData): void {
    this.shade = this.add.rectangle(0, 0, 1, 1, PALETTE.background, 0.8).setOrigin(0);
    this.message = this.add
      .text(0, 0, '', { fontFamily: 'sans-serif', fontSize: 24, color: PALETTE.text })
      .setOrigin(0.5);
    this.layout();

    const resume = (): void => {
      if (!needsRotation(this)) {
        this.scene.resume(paused);
        this.scene.stop();
      }
    };
    // Al levantar el dedo, para que ese mismo toque no cuente como una acción del juego.
    this.input.on(Phaser.Input.Events.POINTER_UP, resume);
    this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, resume);

    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.shade.setSize(width, height);
    this.message
      .setPosition(width / 2, height / 2)
      .setText(needsRotation(this) ? TEXTS.rotate : TEXTS.resume);
  }
}

/** Pausa la escena si se cambia de aplicación, la ventana pierde el foco o el celular queda vertical. */
export function pauseOnInterruption(scene: Phaser.Scene): void {
  let paused = false;
  const pause = (): void => {
    // Cambiar de aplicación avisa dos veces: oculta la página y quita el foco.
    if (!paused) {
      paused = true;
      scene.scene.pause();
      scene.scene.launch(SCENES.pause, { paused: scene.scene.key } satisfies PauseData);
    }
  };
  const onResume = (): void => {
    paused = false;
  };
  const onResize = (): void => {
    if (needsRotation(scene)) {
      pause();
    }
  };

  const { HIDDEN, BLUR } = Phaser.Core.Events;
  scene.game.events.on(HIDDEN, pause);
  scene.game.events.on(BLUR, pause);
  scene.scale.on(Phaser.Scale.Events.RESIZE, onResize);
  scene.events.on(Phaser.Scenes.Events.RESUME, onResume);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.game.events.off(HIDDEN, pause);
    scene.game.events.off(BLUR, pause);
    scene.scale.off(Phaser.Scale.Events.RESIZE, onResize);
    scene.events.off(Phaser.Scenes.Events.RESUME, onResume);
  });
  onResize();
}

/** En PC una ventana alta no molesta. En celular vertical los botones no caben. */
function needsRotation(scene: Phaser.Scene): boolean {
  return scene.sys.game.device.input.touch && scene.scale.height > scene.scale.width;
}

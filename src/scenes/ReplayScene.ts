import Phaser from 'phaser';
import { REPLAY } from '../config/balance';
import { TEXTS } from '../config/texts';
import { KING_ID, RecordingPlayer, type ActorFrame, type Recording } from '../core/recording';
import { StepClock } from '../core/steps';
import { loadLevel } from '../levels';
import { createActorView, type ActorView } from '../views/ActorView';
import { createLevelView, followInLevel } from '../views/levelView';
import { PALETTE } from '../views/palette';
import { SCENES } from './keys';
import { pauseOnInterruption } from './PauseScene';

export interface ReplayData {
  recording: Recording;
}

/** Repite el recorrido sin simular nada: solo lee la grabación. El bloque 1b la convierte en la fase del ídolo. */
export class ReplayScene extends Phaser.Scene {
  private player!: RecordingPlayer;
  private clock!: StepClock;
  private views!: Map<string, ActorView>;

  constructor() {
    super(SCENES.replay);
  }

  create({ recording }: ReplayData): void {
    const level = loadLevel(recording.levelId);
    createLevelView(this, level);

    this.player = new RecordingPlayer(recording);
    this.clock = new StepClock();
    this.views = new Map([
      ...level.hunters.map(({ id }) => [id, createActorView(this, 'person')] as const),
      ...level.dummies.map(({ id }) => [id, createActorView(this, 'dummy')] as const),
    ]);
    const ghost = createActorView(this, 'king');
    ghost.container.setAlpha(0.55);
    this.views.set(KING_ID, ghost);

    this.draw();
    followInLevel(this, level, ghost.container);
    this.addTexts();

    this.time.delayedCall(REPLAY.skipDelay * 1000, () => {
      const again = (): void => {
        this.scene.start(SCENES.level);
      };
      this.input.once(Phaser.Input.Events.POINTER_UP, again);
      this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, (event: KeyboardEvent) => {
        // Quien llegó corriendo todavía tiene la tecla oprimida.
        if (!event.repeat) {
          again();
        }
      });
    });
    pauseOnInterruption(this);
  }

  override update(_time: number, delta: number): void {
    this.player.advance(this.clock.advance(delta));
    this.draw();
  }

  /** Estado actual, para las pruebas en navegador. */
  snapshot(): { step: number; done: boolean; actors: Record<string, ActorFrame> } {
    const actors = [...this.views.keys()].map((id) => [id, this.player.frame(id)] as const);

    return { step: this.player.step, done: this.player.done, actors: Object.fromEntries(actors) };
  }

  private draw(): void {
    for (const [id, view] of this.views) {
      view.show(this.player.frame(id));
    }
  }

  private addTexts(): void {
    const style = { fontFamily: 'sans-serif', color: PALETTE.text };
    const title = this.add.text(0, 20, TEXTS.replayTitle, { ...style, fontSize: 20 });
    const again = this.add.text(0, 46, TEXTS.replayAgain, { ...style, fontSize: 14 });
    for (const text of [title, again]) {
      text.setOrigin(0.5, 0).setScrollFactor(0).setDepth(1000);
    }

    const layout = (): void => {
      title.setX(this.scale.width / 2);
      again.setX(this.scale.width / 2);
    };
    layout();
    this.scale.on(Phaser.Scale.Events.RESIZE, layout);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, layout);
    });
  }
}

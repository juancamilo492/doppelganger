import Phaser from 'phaser';
import { IDOL, KING, TILE } from '../config/balance';
import { TEXTS } from '../config/texts';
import { flyToward, type Point } from '../core/flight';
import { Healing, type Fate, type Outcome } from '../core/healing';
import type { Level } from '../core/level';
import { ghostPace, KING_ID, RecordingPlayer, type ActorFrame, type Recording } from '../core/recording';
import { STEP_SECONDS, StepClock, toSteps } from '../core/steps';
import { IdolInput } from '../input/IdolInput';
import { loadLevel } from '../levels';
import { createActorViews, type ActorView } from '../views/ActorView';
import { CareView } from '../views/CareView';
import { IdolView } from '../views/IdolView';
import { createLevelView, followInLevel } from '../views/levelView';
import { PALETTE } from '../views/palette';
import { SCENES } from './keys';
import { pauseOnInterruption } from './PauseScene';

export interface IdolData {
  recording: Recording;
}

/** `waiting`: el fantasma espera al jugador. `ending`: ya no queda nada por hacer y la cámara va a la fogata. */
type Phase = 'waiting' | 'running' | 'ending' | 'ended';

const GHOST_ALPHA = 0.55;
const HUD_DEPTH = 1000;

/** Fase del ídolo. Repite la grabación del rey y deja reparar lo que hizo. No se puede saltar. */
export class IdolScene extends Phaser.Scene {
  private level!: Level;
  private ghost!: RecordingPlayer;
  private pace!: number;
  private clock!: StepClock;
  private healing!: Healing;
  private controls!: IdolInput;
  private views!: Map<string, ActorView>;
  private idolView!: IdolView;
  private care!: CareView;
  private hint!: Phaser.GameObjects.Text;
  private idol!: Point;
  private phase!: Phase;
  /** Pasos que lleva la espera del comienzo o la del final. */
  private waited!: number;

  constructor() {
    super(SCENES.idol);
  }

  create({ recording }: IdolData): void {
    this.level = loadLevel(recording.levelId);
    createLevelView(this, this.level, 'idol');

    this.ghost = new RecordingPlayer(recording);
    this.pace = ghostPace(recording);
    this.clock = new StepClock();
    this.healing = new Healing(this.level.hunters.map(({ id }) => id));
    this.phase = 'waiting';
    this.waited = 0;

    this.views = createActorViews(this, this.level, 'idol');
    this.views.get(KING_ID)!.container.setAlpha(GHOST_ALPHA);
    this.idolView = new IdolView(this);
    this.care = new CareView(this);
    this.controls = new IdolInput(this);

    const { x, y } = this.ghost.frame(KING_ID);
    this.idol = { x, y: y - KING.height * 1.5 };
    this.hint = this.addText(40, 16, this.sys.game.device.input.touch ? TEXTS.flyTouch : TEXTS.flyMouse);

    this.draw();
    followInLevel(this, this.level, this.idolView.container);
    // Sin esta zona, la cámara se movería con el ídolo y el punto bajo el dedo se alejaría siempre.
    this.cameras.main.setDeadzone(IDOL.cameraZone.width, IDOL.cameraZone.height);
    this.cameras.main.fadeIn(400, 244, 233, 216);
    pauseOnInterruption(this);
  }

  override update(_time: number, delta: number): void {
    for (let steps = this.clock.advance(delta); steps > 0; steps -= 1) {
      this.step();
    }
    this.draw();
  }

  /** Estado actual, para las pruebas en navegador. */
  snapshot(): {
    phase: Phase;
    step: number;
    done: boolean;
    idol: Point;
    cracked: boolean;
    outcome: Outcome;
    fates: Record<string, Fate>;
    arrows: readonly string[];
    actors: Record<string, ActorFrame>;
  } {
    const actors = [...this.views.keys()].map((id) => [id, this.frame(id)] as const);
    const fates = this.level.hunters.map(({ id }) => [id, this.healing.fate(id)] as const);

    return {
      phase: this.phase,
      step: this.ghost.step,
      done: this.ghost.done,
      idol: this.idol,
      cracked: this.healing.cracked,
      outcome: this.healing.outcome,
      fates: Object.fromEntries(fates),
      arrows: this.care.arrows,
      actors: Object.fromEntries(actors),
    };
  }

  private step(): void {
    if (this.phase === 'ending' || this.phase === 'ended') {
      return;
    }
    const moved = this.moveIdol();

    if (this.phase === 'waiting') {
      this.waited += 1;
      if (!moved && this.waited < toSteps(IDOL.maxWait)) {
        return;
      }
      this.phase = 'running';
      this.waited = 0;
      this.tweens.add({ targets: this.hint, alpha: 0, delay: 1500, duration: 400 });
    }

    const events = this.ghost.advance(this.pace);
    const wasCracked = this.healing.cracked;
    this.healing.step(this.idol, this.positions(), events);
    if (this.healing.cracked && !wasCracked) {
      this.cameras.main.shake(180, 0.008);
    }

    if (this.ghost.done && this.healing.settled) {
      this.waited += 1;
      if (this.waited >= toSteps(IDOL.endDelay)) {
        this.end();
      }
    }
  }

  /** Devuelve `true` si el jugador lo está moviendo. */
  private moveIdol(): boolean {
    const target = this.controls.target(this.idol);
    if (!target) {
      return false;
    }
    const { columns, rows } = this.level;
    this.idol = flyToward(this.idol, target, IDOL.speed * STEP_SECONDS, { width: columns * TILE, height: rows * TILE });

    return true;
  }

  private positions(): Record<string, Point> {
    return Object.fromEntries(this.level.hunters.map(({ id }) => [id, this.ghost.frame(id)]));
  }

  /** Lo grabado, salvo lo que el ídolo haya cambiado. */
  private frame(id: string): ActorFrame {
    const frame = this.ghost.frame(id);
    if (!this.level.hunters.some((person) => person.id === id)) {
      return frame;
    }
    const fate = this.healing.fate(id);
    if (fate === 'untouched') {
      return frame;
    }
    return { ...frame, pose: fate === 'healed' || fate === 'dead' ? fate : 'fallen' };
  }

  private draw(): void {
    for (const [id, view] of this.views) {
      view.show(this.frame(id));
    }
    this.idolView.show(this.idol, this.healing.cracked, this.time.now);

    const waiting = this.level.hunters
      .filter(({ id }) => this.healing.fate(id) === 'waiting')
      .map(({ id }) => ({ id, position: this.ghost.frame(id), ...this.healing.progress(id) }));
    this.care.show(this.idol, waiting, this.healing.healingTarget);
  }

  private end(): void {
    this.phase = 'ending';
    this.hint.setVisible(false);

    const { x, floorY } = this.level.bonfire;
    const camera = this.cameras.main.stopFollow();
    camera.pan(x, floorY, IDOL.endPan * 1000, 'Sine.easeInOut');
    camera.once(Phaser.Cameras.Scene2D.Events.PAN_COMPLETE, () => {
      this.phase = 'ended';
      this.addText(70, 22, TEXTS.ending[this.healing.outcome]);
      this.time.delayedCall(IDOL.endLock * 1000, () => this.waitToPlayAgain());
    });
  }

  private waitToPlayAgain(): void {
    this.addText(104, 14, TEXTS.playAgain);
    const again = (): void => {
      this.scene.start(SCENES.level);
    };

    // Tiene que ser un toque nuevo: levantar el dedo con el que se volaba no cuenta.
    this.input.once(Phaser.Input.Events.POINTER_DOWN, () => {
      this.input.once(Phaser.Input.Events.POINTER_UP, again);
    });
    this.input.keyboard?.on(Phaser.Input.Keyboard.Events.ANY_KEY_DOWN, (event: KeyboardEvent) => {
      if (!event.repeat) {
        again();
      }
    });
  }

  /** Un texto centrado que no se mueve con la cámara. */
  private addText(y: number, fontSize: number, text: string): Phaser.GameObjects.Text {
    const label = this.add
      .text(this.scale.width / 2, y, text, { fontFamily: 'sans-serif', fontSize, color: PALETTE.text })
      .setOrigin(0.5, 0)
      .setStroke('#1b1326', 4)
      .setScrollFactor(0)
      .setDepth(HUD_DEPTH);

    const layout = (): void => {
      label.setX(this.scale.width / 2);
    };
    this.scale.on(Phaser.Scale.Events.RESIZE, layout);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, layout);
    });
    return label;
  }
}

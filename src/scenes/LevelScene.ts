import Phaser from 'phaser';
import { KING, TILE } from '../config/balance';
import { centerX, overlaps, strikeBox, type Box } from '../core/boxes';
import type { Level } from '../core/level';
import { KING_ID, Recorder, type ActorFrame } from '../core/recording';
import type { StrikeReach } from '../core/strike';
import { Dummy } from '../entities/Dummy';
import { King } from '../entities/King';
import { Person } from '../entities/Person';
import { PlayerInput } from '../input/PlayerInput';
import { loadLevel, requestedLevel } from '../levels';
import { createActorView, type ActorView } from '../views/ActorView';
import { createLevelView, followInLevel, TILE_INDEX } from '../views/levelView';
import { PALETTE } from '../views/palette';
import { SCENES } from './keys';
import { pauseOnInterruption } from './PauseScene';
import type { ReplayData } from './ReplayScene';

/** Fase del rey. Cada paso de la física lee las acciones, aplica las reglas y graba el resultado. */
export class LevelScene extends Phaser.Scene {
  private level!: Level;
  private king!: King;
  private people!: Person[];
  private dummies!: Dummy[];
  private controls!: PlayerInput;
  private recorder!: Recorder;
  private views!: Map<string, ActorView>;
  private hearts!: Phaser.GameObjects.Rectangle[];
  private holdBar!: Phaser.GameObjects.Rectangle;
  /** Lo que pasa al terminar el intento espera al final del cuadro, cuando la física ya no está a medias. */
  private outcome: 'lost' | 'finished' | null = null;

  constructor() {
    super(SCENES.level);
  }

  create(): void {
    this.level = loadLevel(requestedLevel(window.location.search));
    const ground = this.createGround();

    this.people = this.level.hunters.map((spot) => new Person(this, spot));
    this.dummies = this.level.dummies.map((spot) => new Dummy(this, spot));
    this.king = new King(this, this.level.king);
    this.physics.add.collider(this.king.body, ground, undefined, (_king, tile) =>
      this.canLand(tile as Phaser.Tilemaps.Tile),
    );
    for (const obstacle of [...this.people, ...this.dummies]) {
      this.physics.add.collider(this.king.body, obstacle.body, undefined, () => obstacle.solid);
    }

    this.views = new Map([
      ...this.people.map(({ id }) => [id, createActorView(this, 'person')] as const),
      ...this.dummies.map(({ id }) => [id, createActorView(this, 'dummy')] as const),
      [KING_ID, createActorView(this, 'king')] as const,
    ]);
    this.holdBar = this.add.rectangle(0, 0, 1, 3, PALETTE.blade).setOrigin(0, 0.5).setVisible(false);
    this.hearts = Array.from({ length: KING.hearts }, (_, index) =>
      this.add.rectangle(20 + index * 16, 18, 11, 11, PALETTE.heart).setScrollFactor(0).setDepth(1000),
    );
    this.controls = new PlayerInput(this);

    this.startAttempt();
    this.draw();
    followInLevel(this, this.level, this.kingView.container);
    this.physics.world.on(Phaser.Physics.Arcade.Events.WORLD_STEP, this.step, this);
    pauseOnInterruption(this);
  }

  override update(): void {
    if (this.outcome === 'finished') {
      this.scene.start(SCENES.replay, { recording: this.recorder.finish() } satisfies ReplayData);
      return;
    }
    if (this.outcome === 'lost') {
      this.startAttempt();
    }
    this.draw();
  }

  /** Estado actual, para las pruebas en navegador. */
  snapshot(): { steps: number; hearts: number; actors: Record<string, ActorFrame> } {
    return { steps: this.recorder.length, hearts: this.king.health.hearts, actors: this.frames() };
  }

  private get kingView(): ActorView {
    return this.views.get(KING_ID)!;
  }

  private createGround(): Phaser.Tilemaps.TilemapLayer {
    const ground = createLevelView(this, this.level);
    ground.setCollision([TILE_INDEX.solid, TILE_INDEX.platform]);
    ground.forEachTile((tile) => {
      if (tile.index === TILE_INDEX.platform) {
        tile.setCollision(false, false, true, false);
      }
    });

    // Los lados detienen al rey. Abajo no: caer al vacío termina el intento.
    this.physics.world.setBounds(0, 0, this.level.columns * TILE, this.level.rows * TILE);
    this.physics.world.setBoundsCollision(true, true, false, false);

    return ground;
  }

  /** Una plataforma solo sostiene a quien ya venía por encima. Si no, Phaser lo subiría de un tirón. */
  private canLand(tile: Phaser.Tilemaps.Tile): boolean {
    const { prev, height } = this.king.body;

    return tile.index !== TILE_INDEX.platform || prev.y + height <= tile.pixelY + 0.01;
  }

  private startAttempt(): void {
    this.outcome = null;
    this.king.reset();
    for (const actor of [...this.people, ...this.dummies]) {
      actor.reset();
    }
    this.recorder = new Recorder(this.level.id);
  }

  /** Un paso de la física, con las posiciones y los choques ya resueltos. */
  private step(): void {
    if (this.outcome) {
      return;
    }
    const { king } = this;
    const actions = this.controls.read();
    king.move(actions);

    const result = king.strike.step(actions.strike, this.strikeReach());
    if (result.type !== 'none') {
      king.showStrike();
      if (result.type === 'miss') {
        this.recorder.addEvent('miss');
      } else {
        this.applyStrike(result.type, result.target);
      }
    }

    for (const person of this.people) {
      person.step(king.box);
    }
    for (const dummy of this.dummies) {
      if (dummy.step(king.box) && king.takeHit()) {
        this.recorder.addEvent('hurt', dummy.id);
      }
    }

    if (king.health.hearts === 0 || king.box.y > this.level.rows * TILE) {
      this.outcome = 'lost';
      return;
    }
    if (overlaps(king.box, this.bonfireBox())) {
      this.recorder.addEvent('finish');
      this.outcome = 'finished';
    }
    this.recorder.capture(this.frames());
  }

  private strikeReach(): StrikeReach {
    const body = this.king.box;
    const area = strikeBox(body, this.king.direction, KING.strikeReach);
    const near = this.people
      .filter(({ box }) => overlaps(area, box))
      .sort((a, b) => distance(a.box, body) - distance(b.box, body));

    return {
      attacker: this.dummies.find((dummy) => dummy.threatens(body)) ?? null,
      standing: near.filter(({ state }) => state.condition === 'standing').map(({ id }) => id),
      fallen: near.filter(({ state }) => state.condition === 'fallen').map(({ id }) => id),
    };
  }

  private applyStrike(type: 'wound' | 'kill' | 'deflect', target: string): void {
    const person = this.people.find(({ id }) => id === target);
    if (type === 'wound') {
      person?.state.wound();
    } else if (type === 'kill') {
      person?.state.kill();
    }
    this.recorder.addEvent(type, target);
  }

  private bonfireBox(): Box {
    const { x, floorY } = this.level.bonfire;

    return { x: x - TILE / 2, y: floorY - TILE, width: TILE, height: TILE };
  }

  private frames(): Record<string, ActorFrame> {
    const actors = [...this.people, ...this.dummies].map((actor) => [actor.id, actor.frame()] as const);

    return { [KING_ID]: this.king.frame(), ...Object.fromEntries(actors) };
  }

  private draw(): void {
    for (const [id, frame] of Object.entries(this.frames())) {
      this.views.get(id)?.show(frame);
    }

    const { health, strike, box } = this.king;
    this.kingView.container.setAlpha(health.invulnerable && this.time.now % 200 < 100 ? 0.35 : 1);
    this.hearts.forEach((heart, index) => heart.setAlpha(index < health.hearts ? 1 : 0.2));

    const target = this.people.find(({ id }) => id === strike.hold?.target);
    this.holdBar.setVisible(target !== undefined);
    if (target) {
      this.holdBar
        .setPosition(centerX(target.box) - 12, box.y - 8)
        .setSize(Math.max(1, 24 * (strike.hold?.progress ?? 0)), 3);
    }
  }
}

function distance(a: Box, b: Box): number {
  return Math.abs(centerX(a) - centerX(b));
}

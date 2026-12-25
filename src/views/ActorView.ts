import Phaser from 'phaser';
import { DUMMY, KING } from '../config/balance';
import type { Level } from '../core/level';
import { KING_ID, type ActorFrame } from '../core/recording';
import type { Gaze } from './gaze';
import { PALETTE } from './palette';
import { PersonView, SilhouetteView } from './PersonViews';

/**
 * Dibuja a un personaje a partir de un estado grabado, y de nada más.
 * Las dos fases usan la misma vista. Lo único que cambia con la mirada es cómo se ven las personas.
 */
export interface ActorView {
  readonly container: Phaser.GameObjects.Container;
  show(frame: ActorFrame): void;
}

type ActorKind = 'king' | 'person' | 'dummy';

function createActorView(scene: Phaser.Scene, kind: ActorKind, id: string, gaze: Gaze): ActorView {
  switch (kind) {
    case 'king':
      return new KingView(scene);
    case 'person':
      return gaze === 'king' ? new SilhouetteView(scene) : new PersonView(scene, id);
    case 'dummy':
      return new DummyView(scene);
  }
}

/** Una vista por cada personaje del nivel. El rey va de último, para que quede por delante. */
export function createActorViews(scene: Phaser.Scene, level: Level, gaze: Gaze): Map<string, ActorView> {
  const create = (id: string, kind: ActorKind) => [id, createActorView(scene, kind, id, gaze)] as const;

  return new Map([
    ...level.hunters.map(({ id }) => create(id, 'person')),
    ...level.dummies.map(({ id }) => create(id, 'dummy')),
    create(KING_ID, 'king'),
  ]);
}

class KingView implements ActorView {
  readonly container: Phaser.GameObjects.Container;
  private readonly blade: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene) {
    const top = -KING.height / 2;
    this.blade = scene.add
      .rectangle(KING.width / 2, 0, KING.strikeReach, 3, PALETTE.blade)
      .setOrigin(0, 0.5);
    this.container = scene.add.container(0, 0, [
      scene.add.rectangle(0, 0, KING.width, KING.height, PALETTE.king),
      scene.add.rectangle(0, top + 2, KING.width + 2, 4, PALETTE.crown),
      scene.add.rectangle(3, top + 8, 3, 3, PALETTE.blade),
      this.blade,
    ]);
  }

  show({ x, y, facing, pose }: ActorFrame): void {
    this.container.setPosition(x, y).setScale(facing, 1);
    this.blade.setVisible(pose === 'strike' || pose === 'hold').setAngle(pose === 'hold' ? 45 : 0);
  }
}

class DummyView implements ActorView {
  readonly container: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Rectangle;
  private readonly arm: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene) {
    this.body = scene.add.rectangle(0, 0, DUMMY.width, DUMMY.height, PALETTE.dummy);
    this.arm = scene.add.rectangle(0, -4, DUMMY.reach + DUMMY.width / 2, 5, PALETTE.dummy).setOrigin(0, 0.5);
    this.container = scene.add.container(0, 0, [this.body, this.arm]);
  }

  show({ x, y, facing, pose }: ActorFrame): void {
    // Brazo levantado y amarillo: va a golpear. Extendido: golpeó. Caído y gris: aturdido.
    const look = {
      windup: { angle: -80, color: PALETTE.warning },
      recover: { angle: 0, color: PALETTE.dummy },
      stunned: { angle: 30, color: PALETTE.stunned },
    }[pose as string] ?? { angle: 30, color: PALETTE.dummy };

    this.container.setPosition(x, y).setScale(facing, 1);
    this.arm.setAngle(look.angle).setFillStyle(look.color);
    this.body.setFillStyle(pose === 'stunned' ? PALETTE.stunned : PALETTE.dummy);
  }
}

import Phaser from 'phaser';
import { DUMMY, KING, PERSON } from '../config/balance';
import type { ActorFrame } from '../core/recording';
import { PALETTE } from './palette';

/**
 * Dibuja a un personaje a partir de un estado grabado, y de nada más.
 * El juego y la repetición usan la misma vista, así que se ven igual.
 */
export interface ActorView {
  readonly container: Phaser.GameObjects.Container;
  show(frame: ActorFrame): void;
}

export type ActorKind = 'king' | 'person' | 'dummy';

export function createActorView(scene: Phaser.Scene, kind: ActorKind): ActorView {
  switch (kind) {
    case 'king':
      return new KingView(scene);
    case 'person':
      return new PersonView(scene);
    case 'dummy':
      return new DummyView(scene);
  }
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

class PersonView implements ActorView {
  readonly container: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Rectangle;
  private tick = 0;

  constructor(scene: Phaser.Scene) {
    this.body = scene.add.rectangle(0, 0, PERSON.width, PERSON.height, PALETTE.person);
    this.container = scene.add.container(0, 0, [this.body]);
  }

  show({ x, y, pose }: ActorFrame): void {
    this.tick += 1;
    this.container.setPosition(x, y);

    if (pose === 'fallen' || pose === 'dead') {
      const height = pose === 'dead' ? 4 : 9;
      this.body
        .setSize(PERSON.height, height)
        .setOrigin(0.5)
        .setPosition(0, (PERSON.height - height) / 2)
        .setFillStyle(pose === 'dead' ? PALETTE.dead : PALETTE.fallen);
      return;
    }

    const shake = pose === 'tremble' ? (this.tick % 6 < 3 ? -1 : 1) : 0;
    this.body
      .setSize(PERSON.width, PERSON.height)
      .setOrigin(0.5)
      .setPosition(shake, 0)
      .setFillStyle(PALETTE.person);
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

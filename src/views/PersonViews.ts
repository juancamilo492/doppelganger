import type Phaser from 'phaser';
import { PERSON } from '../config/balance';
import type { ActorFrame, Pose } from '../core/recording';
import type { ActorView } from './ActorView';
import { PALETTE } from './palette';

type Part = Phaser.GameObjects.Rectangle;

const FLOOR = PERSON.height / 2;

/** Cuánto se corre el dibujo de alguien que tiembla. Es igual en las dos miradas. */
class Shake {
  private tick = 0;

  next(pose: Pose): number {
    this.tick += 1;
    return pose === 'tremble' ? (this.tick % 6 < 3 ? -1 : 1) : 0;
  }
}

/**
 * Lo que ve el rey: una silueta roja. La leña que carga a la espalda parecen púas y los ojos brillan,
 * pero tiembla igual que la persona y nunca levanta un arma.
 */
export class SilhouetteView implements ActorView {
  readonly container: Phaser.GameObjects.Container;
  private readonly standing: Phaser.GameObjects.Container;
  private readonly lying: Part;
  private readonly shake = new Shake();

  constructor(scene: Phaser.Scene) {
    const spike = (x: number, y: number, height: number, angle: number): Part =>
      scene.add.rectangle(x, y, 3, height, PALETTE.person).setAngle(angle);

    this.standing = scene.add.container(0, 0, [
      spike(-10, -4, 20, -24),
      spike(-8, -6, 22, -14),
      spike(-5, -8, 20, -4),
      scene.add.rectangle(0, 3, PERSON.width + 2, 18, PALETTE.person),
      scene.add.rectangle(0, -3, PERSON.width + 6, 6, PALETTE.person),
      scene.add.rectangle(0, -8, PERSON.width - 2, 8, PALETTE.person),
      scene.add.rectangle(1, -8, 2, 2, PALETTE.glare),
      scene.add.rectangle(5, -8, 2, 2, PALETTE.glare),
    ]);
    this.lying = scene.add.rectangle(0, 0, PERSON.height, 9, PALETTE.fallen);
    this.container = scene.add.container(0, 0, [this.standing, this.lying]);
  }

  show({ x, y, facing, pose }: ActorFrame): void {
    const down = pose === 'fallen' || pose === 'dead';
    this.container.setPosition(x, y).setScale(facing, 1);
    this.standing.setVisible(!down).setX(this.shake.next(pose));

    const height = pose === 'dead' ? 4 : 9;
    this.lying
      .setVisible(down)
      .setSize(PERSON.height, height)
      .setOrigin(0.5)
      .setPosition(0, FLOOR - height / 2)
      .setFillStyle(pose === 'dead' ? PALETTE.dead : PALETTE.fallen);
  }
}

interface Traits {
  skin: number;
  hair: number;
  clothes: number;
  cap: number;
  beard: boolean;
}

/** Variaciones de quienes no tienen nombre. El rojo no se usa: es de Tomás, y también de las siluetas. */
const TRAITS: readonly [Traits, ...Traits[]] = [
  { skin: 0xd9a37a, hair: 0x4a2c1a, clothes: 0x4f7a4a, cap: 0x8a6a3a, beard: true },
  { skin: 0x8d5a3b, hair: 0x1f1614, clothes: 0xb98a3e, cap: 0x3f6d7a, beard: false },
  { skin: 0xf0c8a0, hair: 0xc9c2b8, clothes: 0x6d5a8a, cap: 0x6f7f4a, beard: true },
];

/** `hunter-2` siempre se ve igual, en cualquier intento. */
function traitsOf(id: string): Traits {
  const number = Number(id.split('-').at(-1)) || 1;

  return TRAITS[(number - 1) % TRAITS.length] ?? TRAITS[0];
}

/** Lo que ve el ídolo: alguien con cara, ropa y un atado de leña a la espalda. */
export class PersonView implements ActorView {
  readonly container: Phaser.GameObjects.Container;
  private readonly figure: Phaser.GameObjects.Container;
  private readonly bundle: Phaser.GameObjects.Container;
  private readonly spilled: Phaser.GameObjects.Container;
  private readonly legs: Part;
  private readonly seatedLegs: Part;
  private readonly bandage: Part;
  private readonly eyes: Part[];
  private readonly mouth: Part;
  private readonly tinted: { part: Part; color: number }[] = [];
  private readonly shake = new Shake();

  constructor(scene: Phaser.Scene, id: string) {
    const traits = traitsOf(id);
    const add = (x: number, y: number, width: number, height: number, color: number): Part => {
      const part = scene.add.rectangle(x, y, width, height, color);
      this.tinted.push({ part, color });
      return part;
    };

    this.bundle = scene.add.container(0, 0, [
      add(-10, -4, 3, 20, PALETTE.wood).setAngle(-24),
      add(-8, -6, 3, 22, PALETTE.woodLight).setAngle(-14),
      add(-5, -8, 3, 20, PALETTE.wood).setAngle(-4),
    ]);
    this.spilled = scene.add.container(0, 0, [
      add(17, FLOOR - 2, 12, 3, PALETTE.wood),
      add(20, FLOOR - 4, 10, 3, PALETTE.woodLight).setAngle(-20),
      add(-18, FLOOR - 2, 10, 3, PALETTE.wood),
    ]);

    this.legs = add(0, 9, 8, 6, PALETTE.trousers);
    this.seatedLegs = add(5, 5, 10, 4, PALETTE.trousers);
    this.eyes = [add(1, -6, 2, 2, PALETTE.ink), add(4, -6, 2, 2, PALETTE.ink)];
    this.mouth = add(2.5, -3, 3, 1, PALETTE.ink);
    this.bandage = add(0, -9, 11, 2, PALETTE.bandage);
    this.figure = scene.add.container(0, 0, [
      this.legs,
      this.seatedLegs,
      add(0, 2, 10, 9, traits.clothes),
      add(0, 5, 10, 1, PALETTE.ink),
      add(3, 3, 3, 6, traits.skin),
      add(0, -6, 10, 9, traits.skin),
      add(-4, -6, 3, 9, traits.hair),
      ...(traits.beard ? [add(2, -2, 6, 2, traits.hair)] : []),
      add(0, -11, 12, 3, traits.cap),
      add(-1, -13, 7, 2, traits.cap),
      ...this.eyes,
      this.mouth,
      this.bandage,
    ]);
    this.container = scene.add.container(0, 0, [this.spilled, this.bundle, this.figure]);
  }

  show({ x, y, facing, pose }: ActorFrame): void {
    const down = pose === 'fallen' || pose === 'dead';
    const seated = pose === 'healed';
    const shake = this.shake.next(pose);

    this.container.setPosition(x, y).setScale(facing, 1);
    // Acostado se apoya de lado en el piso. Sentado baja lo que ya no ocupan las piernas.
    this.figure
      .setAngle(down ? -90 : 0)
      .setPosition(shake, down ? FLOOR - 5 : seated ? 5 : 0);
    this.bundle.setVisible(!down && !seated).setX(shake);
    this.spilled.setVisible(down || seated);
    this.legs.setVisible(!seated);
    this.seatedLegs.setVisible(seated);
    this.bandage.setVisible(seated);

    this.showFace(pose);
    for (const { part, color } of this.tinted) {
      part.setFillStyle(pose === 'dead' ? toGray(color) : color);
    }
  }

  private showFace(pose: Pose): void {
    const closed = pose === 'dead' || pose === 'fallen';
    for (const eye of this.eyes) {
      eye.setSize(2, closed ? 1 : pose === 'tremble' ? 3 : 2).setOrigin(0.5);
    }
    // Boca abierta si tiembla, torcida si está herido, tranquila en lo demás.
    this.mouth.setSize(pose === 'tremble' ? 2 : 3, pose === 'tremble' ? 2 : 1).setOrigin(0.5);
  }
}

/** Sin sangre ni heridas a la vista: quien muere pierde el color. */
function toGray(color: number): number {
  const light = ((color >> 16) & 0xff) * 0.3 + ((color >> 8) & 0xff) * 0.59 + (color & 0xff) * 0.11;
  const level = Math.round(light * 0.7);

  return (level << 16) | (level << 8) | level;
}

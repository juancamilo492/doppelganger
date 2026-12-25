import type Phaser from 'phaser';
import { PERSON } from '../config/balance';
import { centerX, type Box } from '../core/boxes';
import type { Spot } from '../core/level';
import { PersonState } from '../core/person';
import type { ActorFrame, Pose } from '../core/recording';

/** Alguien inocente: estorba el paso y tiembla si el rey se acerca. Nunca ataca. */
export class Person {
  readonly id: string;
  readonly box: Box;
  readonly body: Phaser.Physics.Arcade.StaticBody;
  readonly state = new PersonState();
  private facing: 1 | -1 = -1;
  private scared = false;

  constructor(scene: Phaser.Scene, spot: Spot) {
    this.id = spot.id;
    this.box = {
      x: spot.x - PERSON.width / 2,
      y: spot.floorY - PERSON.height,
      width: PERSON.width,
      height: PERSON.height,
    };
    this.body = scene.physics.add.staticBody(this.box.x, this.box.y, PERSON.width, PERSON.height);
  }

  /** Un caído deja de estorbar. */
  get solid(): boolean {
    return this.state.condition === 'standing';
  }

  step(king: Box): void {
    const distance = centerX(king) - centerX(this.box);
    this.scared = Math.abs(distance) <= PERSON.noticeDistance;
    if (this.scared && this.solid) {
      this.facing = distance < 0 ? -1 : 1;
    }
  }

  reset(): void {
    this.state.reset();
    this.facing = -1;
    this.scared = false;
  }

  frame(): ActorFrame {
    return {
      x: centerX(this.box),
      y: this.box.y + this.box.height / 2,
      facing: this.facing,
      pose: this.pose(),
    };
  }

  private pose(): Pose {
    const { condition } = this.state;

    return condition === 'standing' ? (this.scared ? 'tremble' : 'calm') : condition;
  }
}

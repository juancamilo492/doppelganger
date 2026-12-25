import type Phaser from 'phaser';
import { DUMMY } from '../config/balance';
import { Attack } from '../core/attack';
import { centerX, overlaps, widen, type Box } from '../core/boxes';
import type { Spot } from '../core/level';
import type { ActorFrame } from '../core/recording';

/**
 * Muñeco de la sala de práctica, para probar el desvío. No camina ni persigue.
 * Se quita en el bloque 1c, cuando exista un atacante real.
 */
export class Dummy {
  readonly id: string;
  readonly box: Box;
  readonly body: Phaser.Physics.Arcade.StaticBody;
  private readonly attack = new Attack(DUMMY);
  private facing: 1 | -1 = -1;
  private passable = false;

  constructor(scene: Phaser.Scene, spot: Spot) {
    this.id = spot.id;
    this.box = {
      x: spot.x - DUMMY.width / 2,
      y: spot.floorY - DUMMY.height,
      width: DUMMY.width,
      height: DUMMY.height,
    };
    this.body = scene.physics.add.staticBody(this.box.x, this.box.y, DUMMY.width, DUMMY.height);
  }

  /** Aturdido deja pasar, y no vuelve a estorbar hasta que el rey salga de encima. */
  get solid(): boolean {
    return !this.passable;
  }

  threatens(king: Box): boolean {
    return this.attack.phase === 'windup' && this.reaches(king);
  }

  tryDeflect(): boolean {
    return this.attack.tryDeflect();
  }

  /** Devuelve `true` si en este paso golpea al rey. */
  step(king: Box): boolean {
    if (this.attack.phase === 'rest') {
      this.facing = centerX(king) < centerX(this.box) ? -1 : 1;
    }
    const impact = this.attack.step(this.reaches(king));
    this.passable = this.attack.phase === 'stunned' || (this.passable && overlaps(king, this.box));

    return impact && this.reaches(king);
  }

  reset(): void {
    this.attack.reset();
    this.facing = -1;
    this.passable = false;
  }

  frame(): ActorFrame {
    const { phase } = this.attack;

    return {
      x: centerX(this.box),
      y: this.box.y + this.box.height / 2,
      facing: this.facing,
      pose: phase === 'rest' ? 'calm' : phase,
    };
  }

  private reaches(king: Box): boolean {
    return overlaps(king, widen(this.box, DUMMY.reach));
  }
}

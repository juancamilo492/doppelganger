import type Phaser from 'phaser';
import { KING, PHYSICS } from '../config/balance';
import type { Actions } from '../core/actions';
import type { Box } from '../core/boxes';
import { Health } from '../core/health';
import { JumpControl, jumpMotion } from '../core/jump';
import type { Spot } from '../core/level';
import type { ActorFrame, Pose } from '../core/recording';
import { toSteps } from '../core/steps';
import { StrikeControl } from '../core/strike';

const HURT_GESTURE = 0.25;

/** El rey: un cuerpo físico y sus reglas. No sabe cómo se dibuja ni de dónde vienen las acciones. */
export class King {
  readonly body: Phaser.Physics.Arcade.Body;
  readonly health = new Health();
  readonly strike = new StrikeControl();
  private readonly jump = new JumpControl();
  private facing: 1 | -1 = 1;
  private gestureSteps = 0;
  private hurtSteps = 0;

  constructor(
    scene: Phaser.Scene,
    private readonly spawn: Spot,
  ) {
    this.body = scene.physics.add.body(0, 0, KING.width, KING.height);
    this.body.setCollideWorldBounds(true).setMaxVelocityY(PHYSICS.maxFallSpeed);
    this.reset();
  }

  get box(): Box {
    const { x, y, width, height } = this.body;

    return { x, y, width, height };
  }

  get direction(): 1 | -1 {
    return this.facing;
  }

  /** Aplica las acciones al movimiento del paso siguiente. */
  move({ moveX, jump }: Actions): void {
    if (moveX !== 0) {
      this.facing = moveX;
    }
    this.body.setVelocityX(moveX * KING.runSpeed);

    const change = this.jump.step(this.grounded, jump);
    if (change === 'start') {
      this.body.setVelocityY(-jumpMotion(KING.jumpHeight, KING.jumpDuration).speed);
    } else if (change === 'cut' && this.body.velocity.y < 0) {
      this.body.setVelocityY(this.body.velocity.y * KING.jumpCut);
    }

    this.health.step();
    this.gestureSteps = Math.max(0, this.gestureSteps - 1);
    this.hurtSteps = Math.max(0, this.hurtSteps - 1);
  }

  showStrike(): void {
    this.gestureSteps = toSteps(KING.strikeGesture);
  }

  /** Devuelve `false` si aún era invulnerable. */
  takeHit(): boolean {
    if (!this.health.hit()) {
      return false;
    }
    this.strike.cancelHold();
    this.hurtSteps = toSteps(HURT_GESTURE);
    return true;
  }

  reset(): void {
    this.body.reset(this.spawn.x - KING.width / 2, this.spawn.floorY - KING.height);
    this.health.reset();
    this.strike.cancelHold();
    this.jump.reset();
    this.facing = 1;
    this.gestureSteps = 0;
    this.hurtSteps = 0;
  }

  frame(): ActorFrame {
    // Se lee del cuerpo: el dibujo se actualiza después de cada paso y quedaría atrasado.
    const { x, y } = this.body.center;

    return { x, y, facing: this.facing, pose: this.pose() };
  }

  /**
   * Phaser solo limpia `blocked` en el primer paso de cada cuadro. Si el cuadro trae dos,
   * al despegar seguiría "en el suelo", y por eso también se mira la velocidad.
   */
  private get grounded(): boolean {
    return this.body.blocked.down && this.body.velocity.y >= 0;
  }

  private pose(): Pose {
    if (this.hurtSteps > 0) {
      return 'hurt';
    }
    if (this.gestureSteps > 0) {
      return 'strike';
    }
    if (this.strike.hold) {
      return 'hold';
    }
    if (!this.grounded) {
      return 'air';
    }
    return this.body.velocity.x === 0 ? 'idle' : 'run';
  }
}

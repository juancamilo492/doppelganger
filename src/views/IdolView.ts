import type Phaser from 'phaser';
import { IDOL } from '../config/balance';
import type { Point } from '../core/flight';
import { PALETTE } from './palette';

/** Un ídolo de piedra clara que flota. Cuando se interpone, queda agrietado. */
export class IdolView {
  readonly container: Phaser.GameObjects.Container;
  private readonly glow: Phaser.GameObjects.Arc;
  private readonly cracks: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene) {
    const { width, height } = IDOL;
    this.glow = scene.add.circle(0, 0, 16, PALETTE.idol, 0.18);
    this.cracks = scene.add
      .container(0, 0, [
        scene.add.rectangle(-1, -6, 2, 6, PALETTE.ink).setAngle(25),
        scene.add.rectangle(1, -1, 2, 6, PALETTE.ink).setAngle(-35),
        scene.add.rectangle(0, 5, 2, 7, PALETTE.ink).setAngle(20),
        scene.add.rectangle(width / 2 - 1, height / 2 - 2, 4, 5, PALETTE.idolBackground),
      ])
      .setVisible(false);
    this.container = scene.add.container(0, 0, [
      this.glow,
      scene.add.rectangle(0, 0, width, height, PALETTE.idol),
      scene.add.rectangle(0, -height / 2 - 1, width - 6, 3, PALETTE.idol),
      scene.add.rectangle(0, height / 2 - 2, width, 3, PALETTE.idolShade),
      scene.add.rectangle(-3, -3, 3, 2, PALETTE.ink),
      scene.add.rectangle(3, -3, 3, 2, PALETTE.ink),
      scene.add.rectangle(0, 2, 6, 1, PALETTE.ink),
      this.cracks,
    ]);
    // Por delante de los relojes, que se dibujan alrededor de los heridos.
    this.container.setDepth(950);
  }

  show({ x, y }: Point, cracked: boolean, time: number): void {
    // Solo flota el dibujo: la posición que cuenta para curar no se mueve.
    this.container.setPosition(x, y + Math.sin(time / 300) * 1.5);
    this.glow.setAlpha(cracked ? 0.4 : 1);
    this.cracks.setVisible(cracked);
  }
}

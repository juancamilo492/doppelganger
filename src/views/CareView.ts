import type Phaser from 'phaser';
import type { Point } from '../core/flight';
import { edgeArrow } from '../core/flight';
import { PALETTE } from './palette';

/** Alguien que espera ayuda. `clock` y `healing` van de 0 a 1. */
export interface Waiting {
  id: string;
  position: Point;
  clock: number;
  healing: number;
}

const RING = 19;
const ARROW_MARGIN = 26;
const START = -Math.PI / 2;
const TURN = Math.PI * 2;
/** Por debajo de esto el reloj cambia de color. */
const URGENT = 0.4;

/** Reloj alrededor de cada herido, rayo de curación y flechas hacia quienes no se ven. */
export class CareView {
  private readonly graphics: Phaser.GameObjects.Graphics;
  private pointed: string[] = [];

  constructor(private readonly scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setDepth(900);
  }

  /** A quiénes señala una flecha. */
  get arrows(): readonly string[] {
    return this.pointed;
  }

  show(idol: Point, waiting: readonly Waiting[], healing: string | null): void {
    const { scrollX, scrollY, width, height } = this.scene.cameras.main;
    const view = { x: scrollX, y: scrollY, width, height };

    this.graphics.clear();
    this.pointed = [];
    for (const { id, position, clock, healing: healed } of waiting) {
      if (id === healing) {
        this.graphics
          .lineStyle(3, PALETTE.idol, 0.6)
          .lineBetween(idol.x, idol.y, position.x, position.y);
      }
      this.drawClock(position, clock, healed);

      const arrow = edgeArrow(position, view, ARROW_MARGIN);
      if (arrow) {
        this.pointed.push(id);
        this.drawArrow(arrow, clock);
      }
    }
  }

  private drawClock({ x, y }: Point, clock: number, healed: number): void {
    this.graphics.lineStyle(3, PALETTE.ink, 0.6).strokeCircle(x, y, RING);
    this.drawArc(x, y, RING, 3, clockColor(clock), clock);
    if (healed > 0) {
      this.drawArc(x, y, RING - 5, 5, PALETTE.idol, healed);
    }
  }

  private drawArrow({ x, y, angle }: { x: number; y: number; angle: number }, clock: number): void {
    const at = (distance: number, turn: number): [number, number] => [
      x + Math.cos(angle + turn) * distance,
      y + Math.sin(angle + turn) * distance,
    ];

    this.graphics
      .fillStyle(clockColor(clock))
      .fillTriangle(...at(20, 0), ...at(13, 0.9), ...at(13, -0.9))
      .lineStyle(3, PALETTE.ink, 0.6)
      .strokeCircle(x, y, 8);
    this.drawArc(x, y, 8, 3, clockColor(clock), clock);
  }

  private drawArc(x: number, y: number, radius: number, width: number, color: number, part: number): void {
    this.graphics
      .lineStyle(width, color)
      .beginPath()
      .arc(x, y, radius, START, START + TURN * Math.min(part, 0.9999))
      .strokePath();
  }
}

function clockColor(clock: number): number {
  return clock < URGENT ? PALETTE.urgent : PALETTE.clock;
}

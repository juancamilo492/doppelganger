import Phaser from 'phaser';
import { TEST_RECTANGLE } from '../config/balance';
import { TEXTS } from '../config/texts';
import { keepInside } from '../core/bounds';

/** Escena de la Fase 0: comprueba táctil, pantalla y publicación. Se reemplaza en el bloque 1a. */
export class TouchTestScene extends Phaser.Scene {
  private rectangle!: Phaser.GameObjects.Rectangle;
  private hint!: Phaser.GameObjects.Text;

  constructor() {
    super('TouchTest');
  }

  create(): void {
    const { width, height } = this.scale;

    this.hint = this.add
      .text(width / 2, 24, TEXTS.dragHint, { fontFamily: 'sans-serif', fontSize: 16, color: '#f4e9d8' })
      .setOrigin(0.5);

    this.rectangle = this.add
      .rectangle(width / 2, height / 2, TEST_RECTANGLE.width, TEST_RECTANGLE.height, 0xe4572e)
      .setInteractive({ draggable: true, useHandCursor: true });

    this.rectangle.on(
      Phaser.Input.Events.GAMEOBJECT_DRAG,
      (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => this.moveRectangle(dragX, dragY),
    );

    // La escala pertenece al juego y sobrevive a la escena: hay que soltar el evento al salir.
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this);
    });
  }

  private layout(): void {
    this.hint.setX(this.scale.width / 2);
    this.moveRectangle(this.rectangle.x, this.rectangle.y);
  }

  private moveRectangle(x: number, y: number): void {
    const position = keepInside({ x, y }, TEST_RECTANGLE, this.scale.gameSize);

    this.rectangle.setPosition(position.x, position.y);
  }
}

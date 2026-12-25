export interface ButtonState {
  /** Se oprimió desde la última lectura. */
  pressed: boolean;
  held: boolean;
}

/** Lo que el jugador quiere hacer, venga de táctil, teclado o mouse. */
export interface Actions {
  moveX: -1 | 0 | 1;
  jump: ButtonState;
  strike: ButtonState;
}

/**
 * Une varias fuentes (teclas, dedos) en un solo botón.
 * Recuerda un toque aunque empiece y termine entre dos lecturas.
 */
export class ActionButton {
  private readonly sources = new Set<string>();
  private pressed = false;

  press(source: string): void {
    if (this.sources.has(source)) {
      return;
    }
    this.sources.add(source);
    this.pressed = true;
  }

  release(source: string): void {
    this.sources.delete(source);
  }

  releaseAll(): void {
    this.sources.clear();
    this.pressed = false;
  }

  read(): ButtonState {
    const state = { pressed: this.pressed, held: this.sources.size > 0 };
    this.pressed = false;

    return state;
  }
}

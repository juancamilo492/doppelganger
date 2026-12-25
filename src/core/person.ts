export type Condition = 'standing' | 'fallen' | 'dead';

/** Qué le ha pasado a una persona en este intento. */
export class PersonState {
  private current: Condition = 'standing';

  get condition(): Condition {
    return this.current;
  }

  /** Más golpes a un caído no le hacen nada. */
  wound(): boolean {
    if (this.current !== 'standing') {
      return false;
    }
    this.current = 'fallen';
    return true;
  }

  /** Nadie muere de un solo golpe: primero tiene que estar caído. */
  kill(): boolean {
    if (this.current !== 'fallen') {
      return false;
    }
    this.current = 'dead';
    return true;
  }

  reset(): void {
    this.current = 'standing';
  }
}

import { describe, expect, it } from 'vitest';
import { keepInside } from '../../src/core/bounds';

const area = { width: 480, height: 270 };
const box = { width: 64, height: 64 };

describe('keepInside', () => {
  it('no cambia una posición que ya está dentro', () => {
    expect(keepInside({ x: 200, y: 100 }, box, area)).toEqual({ x: 200, y: 100 });
  });

  it('deja la caja completa a la vista en cada borde', () => {
    expect(keepInside({ x: -50, y: -50 }, box, area)).toEqual({ x: 32, y: 32 });
    expect(keepInside({ x: 999, y: 999 }, box, area)).toEqual({ x: 448, y: 238 });
  });

  it('corrige cada eje por separado', () => {
    expect(keepInside({ x: 999, y: 100 }, box, area)).toEqual({ x: 448, y: 100 });
  });

  it('centra la caja en el eje donde no cabe', () => {
    expect(keepInside({ x: 0, y: 0 }, { width: 600, height: 64 }, area)).toEqual({ x: 240, y: 32 });
  });
});

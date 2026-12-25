import { describe, expect, it } from 'vitest';
import { edgeArrow, flyToward } from '../../src/core/flight';

const AREA = { width: 500, height: 200 };

describe('vuelo del ídolo', () => {
  it('avanza lo mismo en diagonal que en línea recta', () => {
    const straight = flyToward({ x: 0, y: 0 }, { x: 400, y: 0 }, 10, AREA);
    const diagonal = flyToward({ x: 0, y: 0 }, { x: 100, y: 100 }, 10, AREA);

    expect(straight).toEqual({ x: 10, y: 0 });
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(10);
  });

  it('se detiene justo en el punto, sin pasarse', () => {
    expect(flyToward({ x: 0, y: 0 }, { x: 4, y: 3 }, 10, AREA)).toEqual({ x: 4, y: 3 });
    expect(flyToward({ x: 4, y: 3 }, { x: 4, y: 3 }, 10, AREA)).toEqual({ x: 4, y: 3 });
  });

  it('no sale del nivel', () => {
    expect(flyToward({ x: 495, y: 5 }, { x: 900, y: 5 }, 10, AREA)).toEqual({ x: 500, y: 5 });
    expect(flyToward({ x: 5, y: 5 }, { x: 5, y: -90 }, 10, AREA)).toEqual({ x: 5, y: 0 });
  });
});

describe('flecha en el borde', () => {
  const view = { x: 100, y: 0, width: 480, height: 270 };

  it('no aparece si ya se ve', () => {
    expect(edgeArrow({ x: 300, y: 200 }, view, 16)).toBeNull();
  });

  it('señala hacia el lado correcto, a la altura de la persona', () => {
    expect(edgeArrow({ x: 900, y: 200 }, view, 16)).toEqual({ x: 564, y: 200, angle: 0 });
    expect(edgeArrow({ x: 20, y: 200 }, view, 16)).toEqual({ x: 116, y: 200, angle: Math.PI });
  });

  it('en una esquina queda dentro de la pantalla', () => {
    const arrow = edgeArrow({ x: 900, y: 400 }, view, 16)!;

    expect([arrow.x, arrow.y]).toEqual([564, 254]);
    expect(arrow.angle).toBeGreaterThan(0);
    expect(arrow.angle).toBeLessThan(Math.PI / 2);
  });
});

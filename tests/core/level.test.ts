import { describe, expect, it } from 'vitest';
import { parseLevel } from '../../src/core/level';
import { LEVEL_TEXTS, loadLevel, requestedLevel } from '../../src/levels';

/** Un nivel mínimo válido, con la fila de personajes y la del suelo que se pidan. */
function text(actors = '.K..F.', ground = '######', header = '; nombre: Prueba\n; pregunta: ninguna\n'): string {
  const empty = '.'.repeat(actors.length);
  return header + [...Array<string>(15).fill(empty), actors, ground].join('\n') + '\n';
}

describe('parseLevel', () => {
  it('lee datos, casillas y lugares', () => {
    const level = parseLevel('x', text('.Kcp.F', '###=##'));

    expect(level.data).toEqual({ nombre: 'Prueba', pregunta: 'ninguna' });
    expect([level.columns, level.rows]).toEqual([6, 17]);
    expect(level.tiles[16]).toEqual(['solid', 'solid', 'solid', 'platform', 'solid', 'solid']);
    expect(level.king).toEqual({ id: 'king-1', x: 24, floorY: 256 });
    expect(level.hunters).toEqual([{ id: 'hunter-1', x: 40, floorY: 256 }]);
    expect(level.dummies).toHaveLength(1);
    expect(level.bonfire.x).toBe(88);
  });

  it('acepta finales de línea de Windows', () => {
    expect(parseLevel('x', text().replaceAll('\n', '\r\n'))).toEqual(parseLevel('x', text()));
  });

  it.each([
    ['sin inicio', text('....F.'), 'un solo inicio'],
    ['dos inicios', text('.KK.F.'), 'un solo inicio'],
    ['sin fogata', text('.K....'), 'una sola fogata'],
    ['personaje en el aire', text('.Kc.F.', '##.###'), 'no tiene suelo'],
    ['símbolo desconocido', text('.K?.F.'), 'símbolo desconocido "?"'],
    ['filas de distinto ancho', text('.K..F.', '#####'), 'tiene 5 casillas'],
    ['muy bajo', '; nombre: a\n; pregunta: b\n.K.F.\n#####\n', 'tiene 2 filas'],
    ['sin pregunta', text(undefined, undefined, '; nombre: a\n'), 'falta el dato "pregunta"'],
  ])('rechaza un nivel %s', (_case, content, message) => {
    expect(() => parseLevel('x', content)).toThrow(message);
  });
});

describe('niveles del juego', () => {
  it.each(Object.keys(LEVEL_TEXTS))('%s cumple las reglas', (id) => {
    expect(() => loadLevel(id)).not.toThrow();
  });

  it('el muñeco solo está en la sala de práctica', () => {
    const withDummies = Object.keys(LEVEL_TEXTS).filter((id) => loadLevel(id).dummies.length > 0);

    expect(withDummies).toEqual(['practica']);
  });

  it('la dirección escoge el nivel y, si no existe, abre el primero', () => {
    expect(requestedLevel('?nivel=practica')).toBe('practica');
    expect(requestedLevel('')).toBe('bosque');
    expect(requestedLevel('?nivel=toString')).toBe('bosque');
  });
});

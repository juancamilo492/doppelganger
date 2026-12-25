import { TILE } from '../config/balance';

export type TileKind = 'empty' | 'solid' | 'platform';

export interface Spot {
  id: string;
  /** Centro de la casilla y piso donde se apoya, en píxeles. */
  x: number;
  floorY: number;
}

export interface Level {
  id: string;
  /** Líneas `; clave: valor` del comienzo del archivo. */
  data: Record<string, string>;
  columns: number;
  rows: number;
  /** Casillas por fila y columna. */
  tiles: TileKind[][];
  king: Spot;
  bonfire: Spot;
  hunters: Spot[];
  dummies: Spot[];
}

const TILES: Record<string, TileKind> = { '#': 'solid', '=': 'platform' };
const EMPTY = '.';
const SPOTS = { K: 'king', F: 'bonfire', c: 'hunter', p: 'dummy' } as const;

const MIN_ROWS = 17;
const MAX_ROWS = 34;
const REQUIRED_DATA = ['nombre', 'pregunta'];

/** Lee un nivel en texto. Si algo está mal, lanza un error con todos los problemas juntos. */
export function parseLevel(id: string, text: string): Level {
  const problems: string[] = [];
  const data: Record<string, string> = {};
  const map: string[] = [];

  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith(';') && map.length === 0) {
      const separator = line.indexOf(':');
      if (separator === -1) {
        problems.push(`dato sin dos puntos: "${line}"`);
      } else {
        data[line.slice(1, separator).trim()] = line.slice(separator + 1).trim();
      }
    } else if (line.trim() !== '') {
      map.push(line);
    }
  }

  for (const key of REQUIRED_DATA) {
    if (!data[key]) {
      problems.push(`falta el dato "${key}"`);
    }
  }
  if (map.length < MIN_ROWS || map.length > MAX_ROWS) {
    problems.push(`tiene ${map.length} filas y deben ser entre ${MIN_ROWS} y ${MAX_ROWS}`);
  }

  const columns = map[0]?.length ?? 0;
  const spots: Record<(typeof SPOTS)[keyof typeof SPOTS], Spot[]> = { king: [], bonfire: [], hunter: [], dummy: [] };

  const tiles = map.map((line, row) => {
    if (line.length !== columns) {
      problems.push(`la fila ${row + 1} tiene ${line.length} casillas y la primera ${columns}`);
    }

    return [...line].map((symbol, column): TileKind => {
      const kind = SPOTS[symbol as keyof typeof SPOTS];
      if (kind) {
        const below = map[row + 1]?.[column] ?? EMPTY;
        if (!TILES[below]) {
          problems.push(`"${symbol}" no tiene suelo debajo (fila ${row + 1}, columna ${column + 1})`);
        }
        spots[kind].push({
          id: `${kind}-${spots[kind].length + 1}`,
          x: (column + 0.5) * TILE,
          floorY: (row + 1) * TILE,
        });
        return 'empty';
      }
      if (symbol !== EMPTY && !TILES[symbol]) {
        problems.push(`símbolo desconocido "${symbol}" (fila ${row + 1}, columna ${column + 1})`);
      }
      return TILES[symbol] ?? 'empty';
    });
  });

  const [king] = spots.king;
  const [bonfire] = spots.bonfire;
  if (spots.king.length !== 1) {
    problems.push(`debe haber un solo inicio "K" y hay ${spots.king.length}`);
  }
  if (spots.bonfire.length !== 1) {
    problems.push(`debe haber una sola fogata "F" y hay ${spots.bonfire.length}`);
  }
  if (problems.length > 0 || !king || !bonfire) {
    throw new Error(`Nivel "${id}": ${problems.join('; ')}`);
  }

  return { id, data, columns, rows: map.length, tiles, king, bonfire, hunters: spots.hunter, dummies: spots.dummy };
}

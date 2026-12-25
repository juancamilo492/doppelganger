import { parseLevel, type Level } from './core/level';

const files = import.meta.glob<string>('../levels/*.txt', { query: '?raw', import: 'default', eager: true });

/** Texto de cada nivel. El identificador es el nombre del archivo sin número: `01-bosque.txt` es `bosque`. */
export const LEVEL_TEXTS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(files).map(([path, text]) => [path.replace(/^.*\/\d+-(.+)\.txt$/, '$1'), text]),
);

const FIRST_LEVEL = 'bosque';

export function loadLevel(id: string): Level {
  const text = LEVEL_TEXTS[id];
  if (text === undefined) {
    throw new Error(`No existe el nivel "${id}"`);
  }
  return parseLevel(id, text);
}

/** `?nivel=practica` abre otro nivel. Si no existe, se juega el primero. */
export function requestedLevel(search: string): string {
  const id = new URLSearchParams(search).get('nivel');

  return id !== null && Object.hasOwn(LEVEL_TEXTS, id) ? id : FIRST_LEVEL;
}

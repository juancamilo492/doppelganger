/** Rectángulo con origen en la esquina superior izquierda. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Tocarse solo por el borde no cuenta. */
export function overlaps(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}

/** Ensancha una caja hacia los dos lados. */
export function widen(box: Box, amount: number): Box {
  return { ...box, x: box.x - amount, width: box.width + amount * 2 };
}

export function centerX(box: Box): number {
  return box.x + box.width / 2;
}

/** Zona que alcanza un golpe: el cuerpo de quien golpea y un tramo hacia donde mira. */
export function strikeBox(body: Box, facing: 1 | -1, reach: number): Box {
  return { ...body, x: facing === 1 ? body.x : body.x - reach, width: body.width + reach };
}

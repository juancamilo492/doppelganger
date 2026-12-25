export interface Point {
  x: number;
  y: number;
}

/** Vuela en línea recta hacia un punto, sin pasarse y sin salir del nivel. */
export function flyToward(from: Point, target: Point, distance: number, area: { width: number; height: number }): Point {
  const x = target.x - from.x;
  const y = target.y - from.y;
  const total = Math.hypot(x, y);
  const part = total <= distance ? 1 : distance / total;

  return {
    x: clamp(from.x + x * part, 0, area.width),
    y: clamp(from.y + y * part, 0, area.height),
  };
}

/** Dónde poner la flecha que señala algo fuera de la vista, o `null` si ya se ve. Todo en píxeles del mundo. */
export function edgeArrow(
  point: Point,
  view: { x: number; y: number; width: number; height: number },
  margin: number,
): { x: number; y: number; angle: number } | null {
  const right = view.x + view.width;
  const bottom = view.y + view.height;
  if (point.x >= view.x && point.x <= right && point.y >= view.y && point.y <= bottom) {
    return null;
  }

  const x = clamp(point.x, view.x + margin, right - margin);
  const y = clamp(point.y, view.y + margin, bottom - margin);
  return { x, y, angle: Math.atan2(point.y - y, point.x - x) };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

/**
 * Devuelve el centro más cercano al pedido que mantiene la caja completa dentro del área.
 * El área empieza en (0, 0). Si la caja no cabe en un eje, queda centrada en ese eje.
 */
export function keepInside(center: Point, box: Size, area: Size): Point {
  return {
    x: clampAxis(center.x, box.width, area.width),
    y: clampAxis(center.y, box.height, area.height),
  };
}

function clampAxis(center: number, boxLength: number, areaLength: number): number {
  if (boxLength >= areaLength) {
    return areaLength / 2;
  }

  const half = boxLength / 2;

  return Math.min(Math.max(center, half), areaLength - half);
}

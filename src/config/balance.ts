/** Todos los números ajustables del juego. Las escenas no llevan valores sueltos. */

/** Vista base, en píxeles del juego. Siempre queda visible completa. */
export const VIEW = {
  width: 480,
  height: 270,
} as const;

/** Rectángulo de prueba de la Fase 0. Se quita en el bloque 1a. */
export const TEST_RECTANGLE = {
  width: 64,
  height: 64,
} as const;

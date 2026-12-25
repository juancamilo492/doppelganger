/** Todos los números ajustables del juego. Las escenas no llevan valores sueltos. Tiempos en segundos. */

/** Vista base, en píxeles del juego. Siempre queda visible completa. */
export const VIEW = {
  width: 480,
  height: 270,
} as const;

/** Lado de una casilla, en píxeles. */
export const TILE = 16;

export const PHYSICS = {
  /** Pasos por segundo. La grabación guarda un estado por paso. */
  stepsPerSecond: 60,
  maxFallSpeed: 480,
} as const;

export const KING = {
  width: 12,
  height: 24,
  runSpeed: 96,
  jumpHeight: 56,
  /** Desde que despega hasta que vuelve a la misma altura. */
  jumpDuration: 0.7,
  /** Al soltar el botón mientras sube, conserva esta parte de la velocidad. */
  jumpCut: 0.4,
  coyoteTime: 0.1,
  jumpBuffer: 0.1,
  hearts: 3,
  invulnerableTime: 1.5,
  /** Hasta dónde llega el golpe, medido desde el borde del rey. */
  strikeReach: 20,
  /** Cuánto se ve el gesto del golpe. No limita qué tan seguido se puede golpear. */
  strikeGesture: 0.15,
  killHold: 0.6,
} as const;

export const DEFLECT = {
  /** Se desvía si se golpea en este tiempo antes del impacto. */
  window: 0.25,
  stun: 1.5,
} as const;

export const PERSON = {
  width: 12,
  height: 24,
  /** Distancia a la que nota al rey y empieza a temblar. */
  noticeDistance: 72,
} as const;

/** Muñeco de la sala de práctica. Se quita en el bloque 1c, cuando exista un atacante real. */
export const DUMMY = {
  width: 14,
  height: 28,
  reach: 26,
  windup: 0.4,
  recover: 0.8,
} as const;

export const REPLAY = {
  /** Tiempo en que no se puede saltar la repetición, para no hacerlo por accidente. */
  skipDelay: 1,
} as const;

/** Controles táctiles, en píxeles del juego. `zone` es el área que responde, mayor que el dibujo. */
export const TOUCH = {
  stickDeadZone: 6,
  /** Si el dedo se aleja más, el centro lo sigue. Así cambiar de dirección siempre es inmediato. */
  stickRadius: 24,
  jump: { right: 52, bottom: 48, radius: 28, zone: 46 },
  strike: { right: 122, bottom: 36, radius: 21, zone: 36 },
} as const;

/** Rectángulo de prueba de la Fase 0. */
export const TEST_RECTANGLE = {
  width: 64,
  height: 64,
} as const;

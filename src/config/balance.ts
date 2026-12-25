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

export const IDOL = {
  width: 14,
  height: 18,
  speed: 200,
  /** Pasos de la grabación que avanza el fantasma por cada paso real. */
  ghostSpeed: 2,
  /** El fantasma espera a que el jugador mueva al ídolo, pero no más que esto. */
  maxWait: 4,
  /** Tiempo real que tiene cada herido desde que el fantasma lo golpea. */
  woundClock: 2.5,
  healTime: 1,
  /** Distancia entre los centros del ídolo y del herido. Alcanza con el dedo en cualquier parte de la persona. */
  healReach: 40,
  /** Si nadie salió herido, el recorrido no dura más que esto. */
  peacefulTour: 10,
  /** El ídolo queda por encima del dedo, para que no lo tape. */
  fingerOffset: 24,
  /** Zona central en la que el ídolo se mueve sin arrastrar la cámara. */
  cameraZone: { width: 160, height: 120 },
  /** Pausa para ver cómo quedó el último herido antes del cierre. */
  endDelay: 0.8,
  /** Lo que tarda la cámara en llegar a la fogata. */
  endPan: 0.7,
  /** Tiempo en que un toque no sale del cierre, para no hacerlo por accidente. */
  endLock: 1,
} as const;

/** Controles táctiles, en píxeles del juego. `zone` es el área que responde, mayor que el dibujo. */
export const TOUCH = {
  stickDeadZone: 6,
  /** Si el dedo se aleja más, el centro lo sigue. Así cambiar de dirección siempre es inmediato. */
  stickRadius: 24,
  jump: { right: 52, bottom: 48, radius: 28, zone: 46 },
  strike: { right: 122, bottom: 36, radius: 21, zone: 36 },
} as const;

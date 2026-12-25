/** Todos los textos visibles del juego, en un solo lugar para poder traducirlos. */
export const TEXTS = {
  jumpButton: 'Saltar',
  strikeButton: 'Golpear',
  flyTouch: 'Arrastra el dedo para volar',
  flyMouse: 'Vuela con el mouse o con las flechas',
  /** Cierre provisional, según lo peor que haya pasado. En el bloque 1c lo reemplaza la fogata. */
  ending: {
    safe: 'Todos siguen en pie',
    wounded: 'Alguien quedó herido',
    dead: 'Alguien murió',
  },
  playAgain: 'Toca para jugar otra vez',
  resume: 'Toca para seguir',
  rotate: 'Gira el celular',
} as const;

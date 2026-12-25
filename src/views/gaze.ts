import { PALETTE } from './palette';

/** Con qué ojos se dibuja el nivel. La persona y lo que hace son iguales en las dos miradas. */
export type Gaze = 'king' | 'idol';

/** El mismo lugar, con otra luz. */
export const SCENERY = {
  king: { background: PALETTE.background, ground: PALETTE.ground, groundEdge: PALETTE.groundEdge },
  idol: { background: PALETTE.idolBackground, ground: PALETTE.idolGround, groundEdge: PALETTE.idolGroundEdge },
} as const;

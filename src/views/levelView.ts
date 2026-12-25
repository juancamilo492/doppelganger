import Phaser from 'phaser';
import { TILE } from '../config/balance';
import type { Point } from '../core/flight';
import type { Level, TileKind } from '../core/level';
import { SCENERY, type Gaze } from './gaze';
import { PALETTE } from './palette';

const PLATFORM_THICKNESS = 5;

/** Índice de cada casilla en la textura. -1 es vacío para Phaser. */
export const TILE_INDEX: Record<TileKind, number> = { empty: -1, solid: 0, platform: 1 };

/** Dibuja el suelo y la fogata con los colores de una mirada. Devuelve la capa para que el juego le agregue colisiones. */
export function createLevelView(scene: Phaser.Scene, level: Level, gaze: Gaze): Phaser.Tilemaps.TilemapLayer {
  const texture = createTileTexture(scene, gaze);
  scene.cameras.main.setBackgroundColor(SCENERY[gaze].background);

  const map = scene.make.tilemap({
    data: level.tiles.map((row) => row.map((tile) => TILE_INDEX[tile])),
    tileWidth: TILE,
    tileHeight: TILE,
  });
  const tileset = map.addTilesetImage(texture);
  const layer = tileset && map.createLayer(0, tileset, 0, 0);
  if (!layer) {
    throw new Error(`No se pudo dibujar el nivel "${level.id}"`);
  }

  const { x, floorY } = level.bonfire;
  scene.add.rectangle(x, floorY - 2, 18, 4, PALETTE.log);
  scene.add.triangle(x, floorY - 11, 0, 16, 7, 0, 14, 16, PALETTE.bonfire);

  return layer as Phaser.Tilemaps.TilemapLayer;
}

/** La cámara sigue al personaje y apoya el nivel en el borde inferior, donde están los controles. */
export function followInLevel(scene: Phaser.Scene, level: Level, target: Point): void {
  const camera = scene.cameras.main;
  const levelHeight = level.rows * TILE;

  const fit = (): void => {
    const height = Math.max(levelHeight, scene.scale.height);
    camera.setBounds(0, levelHeight - height, level.columns * TILE, height);
  };
  fit();
  camera.startFollow(target);

  scene.scale.on(Phaser.Scale.Events.RESIZE, fit);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, fit);
  });
}

/** Las texturas son del juego, no de la escena: se crea una sola vez por mirada. */
function createTileTexture(scene: Phaser.Scene, gaze: Gaze): string {
  const key = `level-tiles-${gaze}`;
  if (scene.textures.exists(key)) {
    return key;
  }
  const { ground, groundEdge } = SCENERY[gaze];
  const graphics = scene.make.graphics({}, false);
  graphics.fillStyle(ground).fillRect(0, 0, TILE, TILE);
  graphics.fillStyle(groundEdge).fillRect(0, 0, TILE, 2);
  graphics.fillStyle(PALETTE.platform).fillRect(TILE, 0, TILE, PLATFORM_THICKNESS);
  graphics.generateTexture(key, TILE * 2, TILE);
  graphics.destroy();

  return key;
}

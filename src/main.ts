import Phaser from 'phaser';
import { KING, PHYSICS, VIEW } from './config/balance';
import { jumpMotion } from './core/jump';
import { LevelScene } from './scenes/LevelScene';
import { PauseScene } from './scenes/PauseScene';
import { ReplayScene } from './scenes/ReplayScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  backgroundColor: '#1b1326',
  scale: {
    parent: 'game',
    expandParent: false,
    mode: Phaser.Scale.EXPAND,
    width: VIEW.width,
    height: VIEW.height,
  },
  input: {
    // Phaser solo sigue un dedo por defecto. Dos para mover y saltar, y uno más para golpear sin soltar el salto.
    activePointers: 3,
  },
  physics: {
    default: 'arcade',
    arcade: {
      fps: PHYSICS.stepsPerSecond,
      gravity: { x: 0, y: jumpMotion(KING.jumpHeight, KING.jumpDuration).gravity },
    },
  },
  scene: [LevelScene, ReplayScene, PauseScene],
});

// Solo en desarrollo: Playwright no puede leer un canvas, así que consulta el juego por aquí.
if (import.meta.env.DEV) {
  window.__game = game;
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy(true));
}

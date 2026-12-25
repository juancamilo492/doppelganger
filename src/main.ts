import Phaser from 'phaser';
import { VIEW } from './config/balance';
import { TouchTestScene } from './scenes/TouchTestScene';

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
    // Sin esto Phaser solo sigue un dedo, y no se podría mover y saltar a la vez.
    activePointers: 2,
  },
  scene: [TouchTestScene],
});

// Solo en desarrollo: Playwright no puede leer un canvas, así que consulta el juego por aquí.
if (import.meta.env.DEV) {
  window.__game = game;
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy(true));
}

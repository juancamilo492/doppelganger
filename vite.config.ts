import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Rutas relativas: la misma compilación sirve en GitHub Pages, en itch.io y en local.
  base: './',
  build: {
    // Phaser solo pesa cerca de 1,5 MB sin comprimir; el aviso por defecto (500 kB) no aporta.
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['tests/core/**/*.test.ts'],
  },
});

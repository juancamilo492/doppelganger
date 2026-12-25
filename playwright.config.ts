import { defineConfig, devices } from '@playwright/test';

const DEV_URL = 'http://127.0.0.1:5180/';
const BUILD_URL = 'http://127.0.0.1:4180/';

const phone = {
  ...devices['Pixel 7 landscape'],
};

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    screenshot: 'only-on-failure',
    // Sin grabar la pantalla: en un canvas cuesta tanto que el juego corría en cámara lenta.
    trace: { mode: 'retain-on-failure', screenshots: false },
  },
  projects: [
    { name: 'pc', testMatch: 'game.spec.ts', use: { ...devices['Desktop Chrome'], baseURL: DEV_URL } },
    { name: 'celular', testMatch: 'game.spec.ts', use: { ...phone, baseURL: DEV_URL } },
    // Lo que de verdad se publica: compilado y sin herramientas de desarrollo.
    { name: 'publicado', testMatch: 'build.spec.ts', use: { ...phone, baseURL: BUILD_URL } },
  ],
  webServer: [
    // Va en su propio puerto: puede convivir con un `npm run dev` abierto, y Vite por defecto no lo permite.
    { command: 'npx vite --host 127.0.0.1 --port 5180 --strictPort --bypass-lock', url: DEV_URL },
    { command: 'npx vite build && npx vite preview --host 127.0.0.1 --port 4180 --strictPort', url: BUILD_URL },
  ],
});

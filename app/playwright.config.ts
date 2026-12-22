import { defineConfig, devices } from '@playwright/test';

const CI = !!process.env['CI'];

/** Tests de bout en bout : l'app construite (`npm run build`), dans un vrai navigateur, à la taille de l'iPhone SE. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: 0, // un test parfois rouge cache un vrai problème
  timeout: CI ? 60_000 : 30_000,
  expect: { timeout: CI ? 15_000 : 5_000 },
  workers: 2,
  reporter: CI ? [['list'], ['github']] : [['list']], // « github » : les échecs s'affichent sur la page du commit
  use: {
    baseURL: 'http://localhost:4173/',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    actionTimeout: CI ? 15_000 : 5_000, // les machines de GitHub sont parfois 2 fois plus lentes
    serviceWorkers: 'block', // sauf les tests hors ligne : ailleurs, il masquerait le serveur
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 667 } } },
    { name: 'iphone', use: { ...devices['iPhone SE (3rd gen)'] } }, // WebKit, le moteur de Safari
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: !CI },
});

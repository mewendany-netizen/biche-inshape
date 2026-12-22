import { defineConfig, devices } from '@playwright/test';

/** Tests de bout en bout : l'app construite (`npm run build`), dans un vrai navigateur, à la taille de l'iPhone SE. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: 0,
  workers: 2,
  reporter: process.env['CI'] ? [['list'], ['github']] : [['list']], // « github » : les échecs s'affichent sur la page du commit
  use: {
    baseURL: 'http://localhost:4173/',
    locale: 'fr-FR',
    timezoneId: 'Europe/Paris',
    actionTimeout: 5000,
    serviceWorkers: 'block', // sauf les tests hors ligne : ailleurs, il masquerait le serveur
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 667 } } },
    { name: 'iphone', use: { ...devices['iPhone SE (3rd gen)'] } }, // WebKit, le moteur de Safari
  ],
  webServer: { command: 'npx vite preview --port 4173 --strictPort', url: 'http://localhost:4173/', reuseExistingServer: !process.env['CI'] },
});

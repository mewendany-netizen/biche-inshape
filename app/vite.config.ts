import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // l'app est servie dans un sous-dossier (GitHub Pages)
  // Preact : esbuild (inclus dans Vite) lit le JSX d'après tsconfig.json, sans extension.
  build: { outDir: 'dist', assetsInlineLimit: 0 },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});

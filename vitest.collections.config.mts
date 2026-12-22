import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vitest/config';

/** Las miniaturas se importan como imágenes; en las pruebas basta con sus datos. */
function stubImages(): Plugin {
  return {
    name: 'stub-images',
    enforce: 'pre',
    load(id) {
      if (!/\.(jpe?g|png|webp|avif)$/.test(id)) return null;
      return `export default { src: ${JSON.stringify(id)}, width: 1, height: 1 };`;
    },
  };
}

/** Configuración de `npm run collections:check`. */
export default defineConfig({
  plugins: [stubImages(), react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'next/font/google': fileURLToPath(
        new URL('./tests/collections/stubs/next-font.ts', import.meta.url),
      ),
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./vitest.setup.ts', './tests/collections/setup.ts'],
    include: ['tests/collections/**/*.test.{ts,tsx}'],
    css: false,
    testTimeout: 30_000,
  },
});

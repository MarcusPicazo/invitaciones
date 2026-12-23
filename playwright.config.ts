import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 3100);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PORT}`;

/**
 * En entornos que ya traen un Chromium instalado (por ejemplo la nube de
 * Claude Code) se puede indicar su ruta para no descargar otro.
 */
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined;

export default defineConfig({
  testDir: './tests/e2e',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL,
    trace: 'off',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath },
  },
  projects: [
    {
      // La mayoría abre el link desde WhatsApp en un celular: es el perfil principal.
      name: 'movil',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'escritorio',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        // Las pruebas corren contra la versión de producción, no contra `next dev`.
        // `NEXT_PUBLIC_DEV_PAGES=1` deja compiladas las páginas internas (`/dev/...`)
        // para poder probarlas; con `PLAYWRIGHT_SKIP_BUILD` la compilación previa
        // debe haberse hecho con esa misma variable (así lo hace el CI).
        command: process.env.PLAYWRIGHT_SKIP_BUILD
          ? `npm run start -- --port ${PORT}`
          : `npm run build && npm run start -- --port ${PORT}`,
        env: { NEXT_PUBLIC_DEV_PAGES: '1' },
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 240_000,
        stdout: 'ignore',
        stderr: 'pipe',
      },
});

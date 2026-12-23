/**
 * Capturas del Estudio, paso por paso, en celular (390 px) y escritorio (1280 px).
 *
 *   node scripts/studio-captures.mjs [carpeta] [colección] [idioma]
 *
 * Con la app corriendo (`npm run start -- --port 3100` o `PLAYWRIGHT_BASE_URL`).
 * Por defecto guarda en `docs/capturas/etapa-2-5/tanda-2/`.
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';

import { chromium } from '@playwright/test';

const [out = 'docs/capturas/etapa-2-5/tanda-2', collection = 'contraluz', locale = 'es'] =
  process.argv.slice(2);
const base = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3100';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined;

const STEPS = [
  'guide',
  'collection',
  'details',
  'palette',
  'type',
  'motion',
  'sections',
  'media',
  'languages',
  'review',
];
const VIEWPORTS = [
  { name: 'movil', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'escritorio', width: 1280, height: 800, isMobile: false, hasTouch: false },
];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath });
const studioPath = locale === 'es' ? `/es/estudio/${collection}` : `/en/studio/${collection}`;

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    isMobile: viewport.isMobile,
    hasTouch: viewport.hasTouch,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  await page.goto(base + studioPath);
  await page.locator('[data-testid="studio"][data-ready="true"]').waitFor();
  await page
    .frameLocator('[data-testid="studio-preview-frame"]')
    .locator(`[data-collection="${collection}"]`)
    .waitFor();
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(out, `${collection}-vista-${viewport.name}.png`) });
  // En el celular la hoja de controles se sube a su altura media para que se vea el paso.
  const bigger = page.getByTestId('studio-sheet-bigger');
  if (viewport.isMobile && (await bigger.isVisible().catch(() => false))) {
    await bigger.click().catch(() => {});
  }
  for (const [index, step] of STEPS.entries()) {
    await page.getByTestId(`studio-tab-${step}`).click();
    await page.locator(`[data-testid="studio-panel"][data-step="${step}"]`).waitFor();
    await page.waitForTimeout(900);
    const file = path.join(out, `${collection}-${index}-${step}-${viewport.name}.png`);
    await page.screenshot({ path: file });
    console.log(file);
  }
  await context.close();
}
await browser.close();

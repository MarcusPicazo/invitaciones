/**
 * Capturas de una colección para la documentación: invitación (llegada y ya abierta),
 * página del evento y álbum, en celular (390×844) y escritorio (1280×800).
 *
 *   node scripts/collection-captures.mjs <slug> <carpeta> [paleta-extra]
 *
 * Con la app corriendo (`PLAYWRIGHT_BASE_URL`, por defecto http://localhost:3100).
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';

import { chromium } from '@playwright/test';

const [slug, out, extraPalette] = process.argv.slice(2);
if (!slug || !out) {
  console.error('Uso: node scripts/collection-captures.mjs <slug> <carpeta> [paleta-extra]');
  process.exit(1);
}
const base = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3100';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined;
const VIEWPORTS = [
  { name: 'celular', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'escritorio', width: 1280, height: 800, isMobile: false, hasTouch: false },
];

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath });

async function shot(page, name) {
  const file = path.join(out, `${name}.jpg`);
  await page.screenshot({ path: file, type: 'jpeg', quality: 80 });
  console.log(file);
}

/** Toca "Entrar sin sonido" (el segundo botón de la llegada) si la pieza tiene llegada. */
async function enter(page) {
  const button = page.locator('[data-intro-enter="silent"]').first();
  if (await button.isVisible().catch(() => false)) {
    await button.click().catch(() => {});
    return true;
  }
  return false;
}

for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: 1,
    isMobile: viewport.isMobile,
    hasTouch: viewport.hasTouch,
  });
  const page = await context.newPage();
  const open = async (piece, query = '') => {
    await page.goto(`${base}/demo/en/${slug}/${piece}?level=cine${query}`);
    await page.locator(`.cl-${slug}`).first().waitFor();
    await page.waitForTimeout(1500);
  };

  await open('invitation');
  await shot(page, `invitacion-llegada-${viewport.name}`);
  if (await enter(page)) {
    await page.waitForTimeout(1600);
    await shot(page, `invitacion-apertura-${viewport.name}`);
    await page.waitForTimeout(7000);
  }
  await shot(page, `invitacion-${viewport.name}`);
  await page.mouse.wheel(0, viewport.height * 1.6);
  await page.waitForTimeout(1800);
  await shot(page, `invitacion-abajo-${viewport.name}`);

  await open('site');
  await page.mouse.move(viewport.width / 2, viewport.height / 2);
  await page.waitForTimeout(1500);
  await shot(page, `pagina-${viewport.name}`);
  for (const [index, screens] of [1.2, 2.6, 4.5].entries()) {
    await page.mouse.wheel(0, viewport.height * (index === 0 ? screens : 1.6));
    await page.waitForTimeout(1800);
    await shot(page, `pagina-${index + 2}-${viewport.name}`);
  }

  await open('album');
  await shot(page, `album-${viewport.name}`);

  if (extraPalette && viewport.isMobile) {
    await open('invitation', `&palette=${extraPalette}`);
    if (await enter(page)) await page.waitForTimeout(8500);
    await shot(page, `invitacion-${extraPalette}-${viewport.name}`);
  }
  await context.close();
}
await browser.close();

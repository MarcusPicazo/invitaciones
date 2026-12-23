/**
 * Capturas para comprobar que una colección NO cambió a la vista.
 *
 *   node scripts/capturas-comparativas.mjs tomar <carpeta> [slug ...]
 *   node scripts/capturas-comparativas.mjs comparar <carpetaAntes> <carpetaDespues>
 *
 * `tomar` abre cada pieza de la demo (invitación y página del evento, en cada
 * idioma, en celular de 390 px y escritorio de 1280 px) con el reloj detenido,
 * el azar con semilla y movimiento reducido, para que dos corridas del mismo código den exactamente
 * la misma imagen, y guarda la página completa. `comparar` falla si alguna
 * imagen difiere en un solo byte.
 *
 * Necesita la app compilada y corriendo (CAPTURE_BASE_URL, por defecto
 * http://127.0.0.1:3100). Sin slugs, toma Contraluz y Quince Vueltas.
 */
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const [action, ...rest] = process.argv.slice(2);
const baseUrl = process.env.CAPTURE_BASE_URL ?? 'http://127.0.0.1:3100';

/** Rutas de demo por colección. El tercer valor es el tipo de evento, si aplica. */
const DEFAULT_TARGETS = {
  contraluz: [''],
  'quince-vueltas': ['', '/sweet16'],
};
const PIECES = ['invitation', 'site'];
const LOCALES = ['en', 'es'];
const VIEWPORTS = {
  movil: { width: 390, height: 844, isMobile: true, hasTouch: true },
  escritorio: { width: 1280, height: 800, isMobile: false, hasTouch: false },
};
/** Momento fijo: así la cuenta regresiva dice lo mismo en cada corrida. */
const FROZEN_TIME = new Date('2026-12-01T18:00:00Z');

async function take(folder, slugs) {
  await mkdir(folder, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  });
  const chosen = slugs.length > 0 ? slugs : Object.keys(DEFAULT_TARGETS);
  for (const slug of chosen) {
    for (const variant of DEFAULT_TARGETS[slug] ?? ['']) {
      for (const piece of PIECES) {
        for (const locale of LOCALES) {
          for (const [device, viewport] of Object.entries(VIEWPORTS)) {
            const context = await browser.newContext({
              viewport: { width: viewport.width, height: viewport.height },
              deviceScaleFactor: 1,
              isMobile: viewport.isMobile,
              hasTouch: viewport.hasTouch,
              reducedMotion: 'reduce',
            });
            const page = await context.newPage();
            await page.clock.setFixedTime(FROZEN_TIME);
            // Azar con semilla: el confeti y las partículas caen igual cada vez.
            await page.addInitScript(() => {
              let seed = 20261223;
              Math.random = () => {
                seed = (seed * 1664525 + 1013904223) % 4294967296;
                return seed / 4294967296;
              };
            });
            const url = `${baseUrl}/demo/${locale}/${slug}/${piece}${variant}`;
            const response = await page.goto(url, { waitUntil: 'networkidle' });
            if (!response || response.status() !== 200) {
              throw new Error(`${url}: ${response?.status() ?? 'sin respuesta'}`);
            }
            await page.evaluate(() => document.fonts.ready);
            const name = `${slug}${variant.replace('/', '-')}-${piece}-${locale}-${device}.png`;
            // Se espera hasta que dos capturas seguidas salgan iguales:
            // así no queda ningún ajuste de tamaño o fundido a medias.
            let previous = '';
            let shot = Buffer.alloc(0);
            for (let round = 0; round < 12; round += 1) {
              await page.waitForTimeout(round === 0 ? 2500 : 900);
              shot = await page.screenshot({ fullPage: true });
              const current = createHash('sha256').update(shot).digest('hex');
              if (current === previous) break;
              previous = current;
            }
            await writeFile(join(folder, name), shot);
            console.log(`  ${name}`);
            await context.close();
          }
        }
      }
    }
  }
  await browser.close();
}

async function digest(file) {
  return createHash('sha256')
    .update(await readFile(file))
    .digest('hex');
}

async function compare(before, after) {
  const names = (await readdir(before)).filter((name) => name.endsWith('.png')).sort();
  if (names.length === 0) throw new Error(`No hay capturas en ${before}`);
  const different = [];
  for (const name of names) {
    const [a, b] = await Promise.all([
      digest(join(before, name)),
      digest(join(after, name)).catch(() => 'falta'),
    ]);
    if (a !== b) different.push(name);
  }
  console.log(`${names.length - different.length} de ${names.length} capturas son idénticas.`);
  if (different.length > 0) {
    console.error(`Difieren:\n  ${different.join('\n  ')}`);
    process.exit(1);
  }
}

if (action === 'tomar' && rest[0]) {
  await take(rest[0], rest.slice(1));
} else if (action === 'comparar' && rest[0] && rest[1]) {
  await compare(rest[0], rest[1]);
} else {
  console.error('Uso: capturas-comparativas.mjs tomar <carpeta> | comparar <antes> <después>');
  process.exit(1);
}

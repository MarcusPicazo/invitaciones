/**
 * Capturas comparativas "antes / después" de las colecciones.
 *
 *   node scripts/visual-compare.mjs capture <carpeta> [slug ...]
 *   node scripts/visual-compare.mjs compare <carpetaA> <carpetaB>
 *
 * `capture` abre cada pieza de la demo (invitación y página del evento, inglés y
 * español, celular de 390 px y escritorio de 1280 px) con el reloj congelado y
 * movimiento reducido, para que dos corridas del mismo código den exactamente los
 * mismos píxeles, y guarda una captura de página completa por combinación.
 * `compare` dice si las dos carpetas son idénticas píxel por píxel.
 *
 * Sirve para demostrar que un cambio interno no alteró nada visible.
 * Necesita la app corriendo (PREVIEW_BASE_URL, por defecto http://localhost:3000).
 */
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const [mode, ...args] = process.argv.slice(2);
const baseUrl = process.env.PREVIEW_BASE_URL ?? 'http://localhost:3000';

/** Demos que se capturan: [slug, sufijo de la dirección, nombre]. */
const TARGETS = {
  contraluz: [['', 'boda']],
  'quince-vueltas': [
    ['', 'xv'],
    ['/sweet16', 'sweet16'],
  ],
};
const PIECES = ['invitation', 'site'];
const LOCALES = ['en', 'es'];
const VIEWPORTS = [
  { name: 'movil', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'escritorio', width: 1280, height: 800, isMobile: false, hasTouch: false },
];
/** Fecha fija: la cuenta regresiva marca siempre lo mismo. */
const FROZEN_TIME = new Date('2026-12-01T18:00:00Z');

async function capture(folder, slugs) {
  await mkdir(folder, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
  });
  for (const slug of slugs) {
    for (const [suffix, label] of TARGETS[slug] ?? [['', 'demo']]) {
      for (const piece of PIECES) {
        for (const locale of LOCALES) {
          for (const viewport of VIEWPORTS) {
            const { name, ...size } = viewport;
            const file = `${slug}-${label}-${piece}-${locale}-${name}.png`;
            const url = `${baseUrl}/demo/${locale}/${slug}/${piece}${suffix}?motion=reduced`;
            const take = async () => {
              const context = await browser.newContext({
                viewport: { width: size.width, height: size.height },
                deviceScaleFactor: 1,
                isMobile: size.isMobile,
                hasTouch: size.hasTouch,
                reducedMotion: 'reduce',
              });
              const page = await context.newPage();
              await page.clock.install({ time: FROZEN_TIME });
              await page.goto(url, {
                waitUntil: 'networkidle',
              });
              await page.evaluate(() => document.fonts.ready);
              // Deja correr los fundidos y recorre la página para disparar lo que carga al bajar.
              await page.clock.runFor(4000);
              const height = await page.evaluate(() => document.documentElement.scrollHeight);
              for (let y = 0; y < height; y += 600) {
                await page.evaluate((top) => window.scrollTo(0, top), y);
                await page.clock.runFor(300);
              }
              await page.evaluate(() => window.scrollTo(0, 0));
              await page.clock.runFor(2000);
              const shot = await page.screenshot({ fullPage: true });
              await context.close();
              return shot;
            };
            // Se repite hasta que dos tomas seguidas salgan iguales: así un fundido
            // sorprendido a medias no se confunde con un cambio de diseño.
            let shot = await take();
            for (let attempt = 0; attempt < 4; attempt += 1) {
              const again = await take();
              const stable = shot.equals(again);
              shot = again;
              if (stable) break;
            }
            await writeFile(join(folder, file), shot);
            console.log(`✓ ${file}`);
          }
        }
      }
    }
  }
  await browser.close();
}

async function hashes(folder) {
  const files = (await readdir(folder)).filter((file) => file.endsWith('.png')).sort();
  const result = new Map();
  for (const file of files) {
    result.set(
      file,
      createHash('sha256')
        .update(await readFile(join(folder, file)))
        .digest('hex'),
    );
  }
  return result;
}

async function compare(a, b) {
  const [left, right] = await Promise.all([hashes(a), hashes(b)]);
  const names = [...new Set([...left.keys(), ...right.keys()])].sort();
  const lines = [];
  let different = 0;
  for (const name of names) {
    const same = left.get(name) && left.get(name) === right.get(name);
    if (!same) different += 1;
    const short = (hash) => (hash ? hash.slice(0, 16) : '—');
    lines.push(
      `| ${name} | ${short(left.get(name))} | ${short(right.get(name))} | ${same ? 'idéntica' : 'DISTINTA'} |`,
    );
  }
  const report = [
    `# Comparación de capturas`,
    ``,
    `\`${a}\` contra \`${b}\`: ${names.length} capturas, ${different} distintas.`,
    ``,
    `Cada huella es el SHA-256 del PNG (primeros 16 caracteres): si coincide, no cambió ni un píxel.`,
    ``,
    `| Captura | Antes | Después | Resultado |`,
    `| --- | --- | --- | --- |`,
    ...lines,
    ``,
  ].join('\n');
  await writeFile(join(b, '..', 'COMPARACION.md'), report);
  console.log(report);
  if (different > 0) process.exit(1);
}

if (mode === 'capture' && args[0]) {
  await capture(args[0], args.length > 1 ? args.slice(1) : Object.keys(TARGETS));
} else if (mode === 'compare' && args[0] && args[1]) {
  await compare(args[0], args[1]);
} else {
  console.error('Uso: visual-compare.mjs capture <carpeta> [slug ...] | compare <a> <b>');
  process.exit(1);
}

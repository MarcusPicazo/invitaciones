/**
 * Tira de capturas de una pieza: lo que Marcus revisa y lo que el jurado califica.
 *
 *   npm run filmstrip -- <colección> <pieza> [opciones]
 *
 *   <pieza>              invitation | site | album  (también invitacion, pagina)
 *   --base=<url>         dónde corre la app (por defecto PLAYWRIGHT_BASE_URL o http://localhost:3100)
 *   --level=cine         nivel de movimiento forzado (cine | suave | minimo)
 *   --motion=reduced     como si el sistema pidiera menos movimiento (sufijo `-reducido`)
 *   --palette=<id>       otra paleta (sufijo `-<id>`)
 *   --lang=en            idioma de la demo (en | es)
 *   --event=<variante>   variante de la demo (por ejemplo `sweet16`)
 *   --out=<carpeta>      carpeta de salida (por defecto docs/capturas/etapa-2-5/tanda-7/<colección>)
 *   --only=movil         solo un formato (movil | escritorio)
 *
 * Recorre la demo de la pieza en 12 posiciones de scroll en celular (390×844) y
 * en 8 en escritorio (1280×800). Antes entra por la apertura ("Entrar sin
 * sonido") y espera a que termine; en cada posición espera a que la pantalla se
 * asiente. Guarda UNA imagen por formato, con los cuadros numerados en rejilla:
 *
 *   <carpeta>/<pieza>-movil.jpg        6 × 2 cuadros
 *   <carpeta>/<pieza>-escritorio.jpg   4 × 2 cuadros
 *   (con `--motion=reduced`: `<pieza>-movil-reducido.jpg`, etc.)
 *
 * Fuerza `?level=cine` porque los equipos modestos (como la nube de Claude
 * Code, con 2 núcleos) bajan solos a `suave`. Cada tira pesa menos de ~600 KB.
 * Necesita la app corriendo: `npm run build:offline && npm run start -- --port 3100`.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { chromium } from '@playwright/test';

const PIECES = {
  invitation: 'invitation',
  invitacion: 'invitation',
  invitación: 'invitation',
  site: 'site',
  pagina: 'site',
  página: 'site',
  album: 'album',
  álbum: 'album',
};
const FORMATS = [
  {
    name: 'movil',
    label: 'celular 390×844',
    width: 390,
    height: 844,
    isMobile: true,
    hasTouch: true,
    frames: 12,
    columns: 6,
    frameWidth: 236,
  },
  {
    name: 'escritorio',
    label: 'escritorio 1280×800',
    width: 1280,
    height: 800,
    isMobile: false,
    hasTouch: false,
    frames: 8,
    columns: 4,
    frameWidth: 432,
  },
];
const MAX_BYTES = 600 * 1024;
const QUALITIES = [74, 66, 58, 50, 42, 34];

const args = process.argv.slice(2);
const positional = args.filter((arg) => !arg.startsWith('--'));
const flags = Object.fromEntries(
  args
    .filter((arg) => arg.startsWith('--'))
    .map((arg) => {
      const [key, ...rest] = arg.slice(2).split('=');
      return [key, rest.length > 0 ? rest.join('=') : 'true'];
    }),
);
const [slug, pieceArg] = positional;
const piece = PIECES[pieceArg?.toLowerCase() ?? ''];
if (!slug || !piece) {
  console.error(
    'Uso: npm run filmstrip -- <colección> <invitation|site|album> [--base=<url>] [--level=cine] [--motion=reduced] [--palette=<id>] [--lang=en] [--event=<variante>] [--out=<carpeta>] [--only=movil|escritorio]',
  );
  process.exit(1);
}

const base = (flags.base ?? process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3100').replace(
  /\/$/,
  '',
);
const level = flags.level ?? 'cine';
const reduced = flags.motion === 'reduced';
const lang = flags.lang ?? 'en';
const outDir = flags.out ?? path.join('docs/capturas/etapa-2-5/tanda-7', slug);
const suffix = [flags.event, flags.palette, reduced ? 'reducido' : ''].filter(Boolean).join('-');

const query = new URLSearchParams({ level });
if (reduced) query.set('motion', 'reduced');
if (flags.palette) query.set('palette', flags.palette);
const url = `${base}/demo/${lang}/${slug}/${piece}${flags.event ? `/${flags.event}` : ''}?${query}`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Entra por la apertura, si la pieza tiene, y espera a que termine. */
async function enter(page) {
  const button = page.locator('[data-intro-enter="silent"]').first();
  const hasGate = await button
    .waitFor({ state: 'visible', timeout: 2500 })
    .then(() => true)
    .catch(() => false);
  if (!hasGate) return false;
  await button.click().catch(() => {});
  // La apertura dura de 3 a 6 s; `data-phase="done"` avisa que ya se retiró.
  await page
    .waitForFunction(
      () => {
        const intro = document.querySelector('.mk-intro');
        return !intro || intro.getAttribute('data-phase') === 'done';
      },
      undefined,
      { timeout: 12_000 },
    )
    .catch(() => {});
  return true;
}

/** Lleva el scroll a `top` y espera a que la pantalla se asiente. */
async function settle(page, top) {
  await page.evaluate(async (target) => {
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    // Baja por tramos, como un dedo: así se disparan los observadores del camino.
    const from = window.scrollY;
    const steps = Math.max(1, Math.ceil(Math.abs(target - from) / (window.innerHeight * 0.6)));
    for (let step = 1; step <= steps; step += 1) {
      window.scrollTo(0, from + ((target - from) * step) / steps);
      await frame();
      await frame();
    }
    // Espera a que el scroll deje de moverse (scroll suave, anclas).
    let last = -1;
    let still = 0;
    for (let tries = 0; tries < 120 && still < 6; tries += 1) {
      await frame();
      still = Math.abs(window.scrollY - last) < 0.5 ? still + 1 : 0;
      last = window.scrollY;
    }
  }, top);
  // Las transiciones con duración fija (500–900 ms) y los fundidos terminan.
  await sleep(reduced ? 450 : 1100);
}

/** Une los cuadros en una rejilla numerada y la guarda como JPEG de menos de ~600 KB. */
async function compose(context, format, frames, file) {
  const gap = 6;
  const width = format.columns * (format.frameWidth + gap) + gap;
  const title = [slug, piece, format.label, `level=${level}`, lang, suffix]
    .filter(Boolean)
    .join(' · ');
  const cells = frames
    .map(
      (frame, index) =>
        `<figure><img src="data:image/jpeg;base64,${frame.data}" width="${format.frameWidth}"><figcaption><b>${index + 1}</b> ${frame.percent}%</figcaption></figure>`,
    )
    .join('');
  const sheet = await context.newPage();
  await sheet.setViewportSize({ width, height: 200 });
  await sheet.setContent(
    `<!doctype html><style>
      body{margin:0;background:#101010;color:#f2f2f2;font:11px/1.2 ui-monospace,Menlo,monospace}
      h1{margin:0;padding:6px ${gap}px 0;font:inherit;opacity:.8}
      .grid{display:grid;grid-template-columns:repeat(${format.columns},${format.frameWidth}px);gap:${gap}px;padding:${gap}px}
      figure{position:relative;margin:0}
      img{display:block;width:${format.frameWidth}px;height:auto}
      figcaption{position:absolute;top:0;left:0;padding:2px 6px;background:#101010;color:#f2f2f2}
      b{font-size:13px}
    </style><h1>${title}</h1><div class="grid">${cells}</div>`,
  );
  await sheet.evaluate(() =>
    Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {}))),
  );
  let buffer;
  for (const quality of QUALITIES) {
    buffer = await sheet.screenshot({ type: 'jpeg', quality, fullPage: true });
    if (buffer.length <= MAX_BYTES) break;
  }
  await sheet.close();
  writeFileSync(file, buffer);
  return buffer.length;
}

mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});

let failed = false;
for (const format of FORMATS) {
  if (flags.only && flags.only !== format.name) continue;
  const context = await browser.newContext({
    viewport: { width: format.width, height: format.height },
    deviceScaleFactor: 1,
    isMobile: format.isMobile,
    hasTouch: format.hasTouch,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const response = await page.goto(url, { waitUntil: 'networkidle' }).catch(() => null);
  const found = await page
    .locator(`.cl-${slug}`)
    .first()
    .waitFor({ timeout: 15_000 })
    .then(() => true)
    .catch(() => false);
  if (!response || !response.ok() || !found) {
    console.error(`No se pudo abrir ${url} (¿está corriendo la app? ¿existe la colección?)`);
    failed = true;
    await context.close();
    break;
  }
  await page.evaluate(() => document.fonts.ready);
  const entered = await enter(page);
  await sleep(entered ? 900 : 1500);

  const frames = [];
  for (let index = 0; index < format.frames; index += 1) {
    const fraction = index / (format.frames - 1);
    // El alto puede cambiar mientras se recorre (medios que cargan): se mide cada vez.
    const max = await page.evaluate(
      () => document.documentElement.scrollHeight - window.innerHeight,
    );
    await settle(page, Math.round(Math.max(0, max) * fraction));
    const shot = await page.screenshot({ type: 'jpeg', quality: 78 });
    frames.push({ data: shot.toString('base64'), percent: Math.round(fraction * 100) });
  }

  const file = path.join(outDir, `${piece}-${format.name}${suffix ? `-${suffix}` : ''}.jpg`);
  const bytes = await compose(context, format, frames, file);
  console.log(`${file}  ${Math.round(bytes / 1024)} KB  (${frames.length} cuadros)`);
  await context.close();
}
await browser.close();
process.exit(failed ? 1 : 0);

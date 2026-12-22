#!/usr/bin/env node
/**
 * Mide las páginas clave con Lighthouse como si fueran un celular de gama media
 * con 4G, y falla si alguna no cumple las metas del plan (sección 10):
 *
 *   - rendimiento de 85 o más
 *   - accesibilidad de 95 o más
 *   - LCP de 2.5 s o menos
 *   - CLS menor de 0.1
 *
 * Uso:
 *   npm run build && npm run lighthouse
 *
 * Variables opcionales:
 *   LIGHTHOUSE_BASE_URL   Servidor ya encendido. Si falta, el script enciende
 *                         `next start` en el puerto 3200 y lo apaga al terminar.
 *   LIGHTHOUSE_ONLY       Filtra por texto de la ruta (ej. `demo`).
 *   CHROME_PATH           Navegador a usar. Si falta, se usa el de Playwright.
 */
import { spawn } from 'node:child_process';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const reportsDir = join(root, 'reports', 'lighthouse');

const THRESHOLDS = {
  performance: 85,
  accessibility: 95,
  lcpMs: 2500,
  cls: 0.1,
};

/** Cuántas veces se repite una página que no pasó, para quedarse con la mediana. */
const MAX_RUNS = 3;
const OWN_PORT = 3200;

async function collectionSlugs() {
  const entries = await readdir(join(root, 'src', 'collections'), { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort();
}

async function pagesToMeasure() {
  const slugs = await collectionSlugs();
  const pages = [
    '/en',
    '/es/colecciones',
    '/en/pricing',
    ...slugs.map((slug) => `/en/collections/${slug}`),
    // Las piezas con datos de ejemplo: lo que abrirá un invitado en su celular.
    ...slugs.flatMap((slug) => [`/demo/es/${slug}/invitation`, `/demo/es/${slug}/site`]),
    // Una pieza en inglés y como otro tipo de evento: la invitación de Sweet 16.
    ...(slugs.includes('quince-vueltas') ? ['/demo/en/quince-vueltas/invitation/sweet16'] : []),
  ];
  const only = process.env.LIGHTHOUSE_ONLY;
  return only ? pages.filter((path) => path.includes(only)) : pages;
}

async function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const { chromium } = await import('@playwright/test');
  return chromium.executablePath();
}

async function waitForServer(url, timeoutMs = 60_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url, { redirect: 'manual' });
      if (response.status < 500) return;
    } catch {
      // Todavía no responde.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`El servidor no respondió en ${url}`);
}

/** Enciende `next start` si no se indicó un servidor. Devuelve cómo apagarlo. */
async function ensureServer() {
  const given = process.env.LIGHTHOUSE_BASE_URL;
  if (given) return { baseUrl: given.replace(/\/+$/, ''), stop: () => {} };

  const baseUrl = `http://127.0.0.1:${OWN_PORT}`;
  const server = spawn('npx', ['next', 'start', '--port', String(OWN_PORT)], {
    cwd: root,
    stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    detached: true,
  });
  const stop = () => {
    try {
      process.kill(-server.pid, 'SIGTERM');
    } catch {
      // Ya estaba apagado.
    }
  };
  try {
    await waitForServer(baseUrl);
  } catch (error) {
    stop();
    throw error;
  }
  return { baseUrl, stop };
}

async function measureOnce(url, port) {
  const result = await lighthouse(url, {
    port,
    output: 'json',
    logLevel: 'error',
    onlyCategories: ['performance', 'accessibility'],
    // Valores por defecto de Lighthouse: celular, 4G lento simulado y CPU 4 veces más lenta.
    formFactor: 'mobile',
  });
  if (!result) throw new Error(`Lighthouse no devolvió resultado para ${url}`);
  const { lhr } = result;
  if (lhr.runtimeError) throw new Error(`${url}: ${lhr.runtimeError.message}`);
  const audit = (id) => lhr.audits[id]?.numericValue ?? Number.NaN;
  return {
    performance: Math.round((lhr.categories.performance.score ?? 0) * 100),
    accessibility: Math.round((lhr.categories.accessibility.score ?? 0) * 100),
    lcpMs: Math.round(audit('largest-contentful-paint')),
    cls: Number(audit('cumulative-layout-shift').toFixed(3)),
    tbtMs: Math.round(audit('total-blocking-time')),
    failedA11y: Object.values(lhr.audits)
      .filter(
        (item) =>
          lhr.categories.accessibility.auditRefs.some((ref) => ref.id === item.id) &&
          item.score !== null &&
          item.score < 1,
      )
      .map((item) => item.id),
  };
}

function problems(metrics) {
  const found = [];
  if (metrics.performance < THRESHOLDS.performance) found.push('rendimiento');
  if (metrics.accessibility < THRESHOLDS.accessibility) found.push('accesibilidad');
  if (metrics.lcpMs > THRESHOLDS.lcpMs) found.push('LCP');
  if (metrics.cls >= THRESHOLDS.cls) found.push('CLS');
  return found;
}

function median(runs) {
  const pick = (key) => {
    const sorted = runs.map((run) => run[key]).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  };
  return {
    performance: pick('performance'),
    accessibility: pick('accessibility'),
    lcpMs: pick('lcpMs'),
    cls: pick('cls'),
    tbtMs: pick('tbtMs'),
    failedA11y: runs[0].failedA11y,
  };
}

async function measure(url, port) {
  const runs = [await measureOnce(url, port)];
  // Lighthouse varía entre corridas: una página que no pasa se mide otra vez.
  while (problems(median(runs)).length > 0 && runs.length < MAX_RUNS) {
    runs.push(await measureOnce(url, port));
  }
  return { ...median(runs), runs: runs.length };
}

const pages = await pagesToMeasure();
const { baseUrl, stop } = await ensureServer();
const chrome = await launch({
  chromePath: await chromePath(),
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
});

const results = [];
try {
  for (const path of pages) {
    const metrics = await measure(`${baseUrl}${path}`, chrome.port);
    const failed = problems(metrics);
    results.push({ path, ...metrics, failed });
    console.log(
      `${failed.length ? '✗' : '✓'} ${path.padEnd(42)} rendimiento ${String(metrics.performance).padStart(3)} · accesibilidad ${String(metrics.accessibility).padStart(3)} · LCP ${(metrics.lcpMs / 1000).toFixed(2)} s · CLS ${metrics.cls} · TBT ${metrics.tbtMs} ms${
        failed.length ? `  ← ${failed.join(', ')}` : ''
      }${metrics.failedA11y.length ? `  [${metrics.failedA11y.join(', ')}]` : ''}`,
    );
  }
} finally {
  await chrome.kill();
  stop();
}

await mkdir(reportsDir, { recursive: true });
await writeFile(
  join(reportsDir, 'summary.json'),
  `${JSON.stringify({ thresholds: THRESHOLDS, results }, null, 2)}\n`,
);

const failing = results.filter((result) => result.failed.length > 0);
if (failing.length > 0) {
  console.error(
    `\n${failing.length} de ${results.length} páginas no cumplen las metas de rendimiento o accesibilidad.`,
  );
  process.exit(1);
}
console.log(`\nLas ${results.length} páginas cumplen las metas.`);

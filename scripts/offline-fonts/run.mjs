/**
 * Compila o arranca la app SIN salida a Google Fonts (nube de Claude Code).
 *
 *   node scripts/offline-fonts/run.mjs build     → como `next build`
 *   node scripts/offline-fonts/run.mjs dev       → como `next dev`
 *
 * Pasos: 1) instala copias de las fuentes (Fontsource, desde npm) en
 * `.cache/offline-fonts`; 2) hace una compilación de sondeo para saber qué
 * direcciones de Google Fonts pide el código; 3) las responde con las copias
 * locales (ver `mock.cjs`) y corre el comando pedido.
 *
 * En GitHub Actions y en producción NO se usa: ahí se bajan las fuentes reales.
 */
import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const cache = path.join(root, '.cache/offline-fonts');
const modules = path.join(cache, 'node_modules');
const require = createRequire(import.meta.url);

/** Familias que usa el proyecto. Al sumar una fuente nueva, agrégala aquí. */
const PACKAGES = [
  '@fontsource-variable/bodoni-moda',
  '@fontsource-variable/cinzel',
  '@fontsource-variable/cormorant-garamond',
  '@fontsource-variable/figtree',
  '@fontsource-variable/fraunces',
  '@fontsource-variable/geist',
  '@fontsource-variable/hanken-grotesk',
  '@fontsource-variable/instrument-sans',
  '@fontsource-variable/jost',
  '@fontsource-variable/manrope',
  '@fontsource-variable/newsreader',
  '@fontsource-variable/unbounded',
  '@fontsource-variable/work-sans',
  '@fontsource/dm-mono',
  '@fontsource/gloock',
  '@fontsource/instrument-serif',
  '@fontsource/pinyon-script',
];

function installFonts() {
  const missing = PACKAGES.filter((name) => !existsSync(path.join(modules, name)));
  if (missing.length === 0) return;
  mkdirSync(cache, { recursive: true });
  if (!existsSync(path.join(cache, 'package.json'))) {
    writeFileSync(path.join(cache, 'package.json'), '{"private":true}\n');
  }
  console.log(`[sin red] Instalando ${missing.length} fuentes locales…`);
  const result = spawnSync('npm', ['install', '--no-audit', '--no-fund', ...missing], {
    cwd: cache,
    stdio: 'inherit',
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

/** Compilación de sondeo: falla rápido y deja en su salida las direcciones que faltan. */
function discoverUrls() {
  const probe = spawnSync('npx', ['next', 'build'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    maxBuffer: 64 * 1024 * 1024,
  });
  const output = `${probe.stdout}\n${probe.stderr}`;
  return [...new Set(output.match(/https:\/\/fonts\.googleapis\.com\/[^\s'")]+/g) ?? [])];
}

function serveFonts() {
  return new Promise((resolve) => {
    const server = createServer((request, response) => {
      const file = path.join(modules, decodeURIComponent((request.url ?? '/').split('?')[0]));
      if (!file.startsWith(modules) || !existsSync(file) || !statSync(file).isFile()) {
        response.writeHead(404).end();
        return;
      }
      response.writeHead(200, { 'content-type': 'font/woff2' });
      createReadStream(file).pipe(response);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const [command = 'build', ...rest] = process.argv.slice(2);

installFonts();
const urls = discoverUrls();
if (urls.length === 0) {
  console.log('[sin red] La compilación de sondeo no pidió fuentes: hay red o ya está en caché.');
}
const server = await serveFonts();
const origin = `http://127.0.0.1:${server.address().port}/`;
const mock = require('./mock.cjs');
const responses = Object.fromEntries(
  urls.map((url) => [url, mock[url].replaceAll(`url(${modules}/`, `url(${origin}`)]),
);
const responsesFile = path.join(cache, 'responses.cjs');
writeFileSync(responsesFile, `module.exports = ${JSON.stringify(responses, null, 1)};\n`);
console.log(`[sin red] ${urls.length} fuentes servidas desde ${origin}`);

const child = spawn('npx', ['next', command, ...rest], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, NEXT_FONT_GOOGLE_MOCKED_RESPONSES: responsesFile },
});
const stop = () => child.kill('SIGTERM');
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
child.on('exit', (code) => {
  server.close();
  process.exit(code ?? 0);
});

/**
 * Prepara las fuentes para compilar SIN acceso a Google Fonts.
 *
 *   node scripts/fuentes-sin-red.mjs
 *
 * En algunos entornos (por ejemplo la nube de Claude Code) la red no deja
 * llegar a `fonts.googleapis.com`, y `next build` falla al pedir las fuentes.
 * Este script:
 *
 * 1. Lee todas las llamadas a `next/font/google` del proyecto.
 * 2. Instala esas familias desde npm (paquetes de Fontsource) en
 *    `node_modules/.cache/fuentes-sin-red/` (fuera del repositorio).
 * 3. Escribe ahí `respuestas.cjs` con lo que Google habría contestado.
 *
 * 4. Sirve los archivos de fuente desde esta misma máquina y corre el comando
 *    que le pases, ya con las fuentes simuladas:
 *
 *   node scripts/fuentes-sin-red.mjs npm run build
 *   node scripts/fuentes-sin-red.mjs npm run test:e2e
 *
 * Solo sirve para compilar y probar en local. En GitHub Actions y en
 * producción las fuentes vienen de Google, como siempre.
 */
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const FONT_DIR = 'next/dist/compiled/@next/font/dist/google';
const { validateGoogleFontFunctionCall } = require(
  `${FONT_DIR}/validate-google-font-function-call`,
);
const { getFontAxes } = require(`${FONT_DIR}/get-font-axes`);
const { getGoogleFontsUrl } = require(`${FONT_DIR}/get-google-fonts-url`);
const fontData = require(`${FONT_DIR}/font-data.json`);

const ROOT = process.cwd();
const CACHE = join(ROOT, 'node_modules/.cache/fuentes-sin-red');
const LATIN_RANGE =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

/** Archivos de código donde puede haber fuentes. */
function sourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

/** Llamadas `Familia({ ... })` de un archivo que importa `next/font/google`. */
function fontCalls(source) {
  const imported = source.match(/import\s*\{([^}]+)\}\s*from\s*'next\/font\/google'/);
  if (!imported) return [];
  const names = imported[1]
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
  const calls = [];
  for (const name of names) {
    const pattern = new RegExp(`=\\s*${name}\\(\\s*(\\{[\\s\\S]*?\\})\\s*\\)`, 'g');
    for (const match of source.matchAll(pattern)) {
      // El objeto de opciones es un literal sin referencias externas.
      calls.push({ name, options: new Function(`return (${match[1]});`)() });
    }
  }
  return calls;
}

const slugOf = (family) => family.toLowerCase().replace(/\s+/g, '-');

function install(packages) {
  mkdirSync(CACHE, { recursive: true });
  if (!existsSync(join(CACHE, 'package.json'))) {
    writeFileSync(join(CACHE, 'package.json'), '{"private":true}\n');
  }
  const missing = packages.filter((name) => !existsSync(join(CACHE, 'node_modules', name)));
  if (missing.length === 0) return;
  console.log(`Instalando ${missing.length} familias desde npm…`);
  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--silent', ...missing], {
    cwd: CACHE,
    stdio: 'inherit',
  });
}

/** Archivo WOFF2 de Fontsource que mejor corresponde a lo pedido. */
function fontFile(pkgDir, slug, { variable, axes, weight, style }) {
  const files = join(pkgDir, 'files');
  const candidates = variable
    ? [
        ...(axes.length > 0
          ? [`${slug}-latin-full-${style}.woff2`, `${slug}-latin-${axes[0]}-${style}.woff2`]
          : []),
        `${slug}-latin-wght-${style}.woff2`,
        `${slug}-latin-standard-${style}.woff2`,
        `${slug}-latin-full-${style}.woff2`,
      ]
    : [`${slug}-latin-${weight}-${style}.woff2`];
  const found = candidates.find((file) => existsSync(join(files, file)));
  if (!found) throw new Error(`No hay archivo para ${slug} (${candidates.join(', ')})`);
  return join(files, found);
}

const calls = sourceFiles(join(ROOT, 'src')).flatMap((file) =>
  fontCalls(readFileSync(file, 'utf8')),
);

const requests = calls.map(({ name, options }) => {
  const { fontFamily, weights, styles, display, selectedVariableAxes } =
    validateGoogleFontFunctionCall(name, options);
  const axes = getFontAxes(fontFamily, weights, styles, selectedVariableAxes);
  const url = getGoogleFontsUrl(fontFamily, axes, display);
  const variable = weights.length === 1 && weights[0] === 'variable';
  return { fontFamily, weights, styles, display, selectedVariableAxes, url, variable };
});

const packageOf = (request) =>
  `${request.variable ? '@fontsource-variable' : '@fontsource'}/${slugOf(request.fontFamily)}`;

install([...new Set(requests.map(packageOf))]);

// Turbopack descarga cada archivo de fuente por HTTP: se sirven desde aquí.
const served = join(CACHE, 'node_modules');
const server = createServer((request, response) => {
  const file = join(served, decodeURIComponent(new URL(request.url, 'http://x').pathname));
  if (!file.startsWith(served) || !existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'content-type': 'font/woff2' }).end(readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const responses = {};
for (const request of requests) {
  const slug = slugOf(request.fontFamily);
  const pkgDir = join(CACHE, 'node_modules', packageOf(request));
  const wght = fontData[request.fontFamily]?.axes?.find((axis) => axis.tag === 'wght');
  const blocks = [];
  for (const style of request.styles) {
    for (const weight of request.weights) {
      const file = fontFile(pkgDir, slug, {
        variable: request.variable,
        axes: request.selectedVariableAxes ?? [],
        weight,
        style,
      });
      const fontWeight = request.variable ? `${wght?.min ?? 100} ${wght?.max ?? 900}` : weight;
      blocks.push(
        `/* latin */\n@font-face {\n  font-family: '${request.fontFamily}';\n  font-style: ${style};\n  font-weight: ${fontWeight};\n  font-display: ${request.display};\n  src: url(${origin}${file.slice(served.length)}) format('woff2');\n  unicode-range: ${LATIN_RANGE};\n}`,
      );
    }
  }
  responses[request.url] = blocks.join('\n');
}

const target = join(CACHE, 'respuestas.cjs');
writeFileSync(target, `module.exports = ${JSON.stringify(responses, null, 2)};\n`);
console.log(`Fuentes simuladas: ${Object.keys(responses).length} (servidas en ${origin}).`);

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.log(
    'Pasa el comando a correr, por ejemplo: node scripts/fuentes-sin-red.mjs npm run build',
  );
  server.close();
} else {
  const noProxy = [process.env.NO_PROXY, '127.0.0.1', 'localhost'].filter(Boolean).join(',');
  const child = spawn(command, args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      NEXT_FONT_GOOGLE_MOCKED_RESPONSES: target,
      NO_PROXY: noProxy,
      no_proxy: noProxy,
    },
  });
  child.on('exit', (code) => {
    server.close();
    process.exit(code ?? 1);
  });
}

/* eslint-disable @typescript-eslint/no-require-imports -- Next.js carga este archivo con require() */
/**
 * Respuestas de mentira de Google Fonts para compilar SIN red.
 *
 * La nube de Claude Code no deja salir a fonts.googleapis.com, y `next/font/google`
 * las pide al compilar. Con `npm run build:offline` Next.js lee este archivo
 * (variable NEXT_FONT_GOOGLE_MOCKED_RESPONSES) y toma las fuentes de las copias de
 * Fontsource que instala `scripts/offline-fonts/install.mjs` en `.cache/offline-fonts`.
 *
 * Solo sirve para probar en local: en GitHub Actions y en producción se usan las
 * fuentes reales de Google.
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../.cache/offline-fonts/node_modules');
const LATIN_RANGE =
  'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';

function fileFor(slug, style, weight) {
  const variable = path.join(ROOT, '@fontsource-variable', slug, 'files');
  for (const axis of ['full', 'opsz', 'wght']) {
    const candidate = path.join(variable, `${slug}-latin-${axis}-${style}.woff2`);
    if (fs.existsSync(candidate)) return candidate;
  }
  const fixed = path.join(ROOT, '@fontsource', slug, 'files');
  for (const w of [weight, '400']) {
    const candidate = path.join(fixed, `${slug}-latin-${w}-${style}.woff2`);
    if (fs.existsSync(candidate)) return candidate;
  }
  return undefined;
}

function cssFor(url) {
  const family = new URL(url).searchParams.get('family');
  if (!family) return undefined;
  const [name, spec = ''] = family.split(':');
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  const [axesPart = '', tuplesPart = ''] = spec.split('@');
  const axes = axesPart.split(',');
  const tuples = tuplesPart ? tuplesPart.split(';') : ['400'];
  let css = '';
  for (const tuple of tuples) {
    const values = tuple.split(',');
    const italic = axes.includes('ital') && values[axes.indexOf('ital')] === '1';
    const weight = (axes.includes('wght') ? values[axes.indexOf('wght')] : '400') || '400';
    const style = italic ? 'italic' : 'normal';
    const file = fileFor(slug, style, weight.split('..')[0]);
    if (!file) {
      throw new Error(
        `Fuente sin copia local: ${name} (${style} ${weight}). Agrégala en scripts/offline-fonts/install.mjs`,
      );
    }
    css += `/* latin */\n@font-face {\n  font-family: '${name}';\n  font-style: ${style};\n  font-weight: ${weight.replace('..', ' ')};\n  font-display: swap;\n  src: url(${file}) format('woff2');\n  unicode-range: ${LATIN_RANGE};\n}\n`;
  }
  return css;
}

module.exports = new Proxy(
  {},
  {
    get: (_target, key) =>
      typeof key === 'string' && key.startsWith('http') ? cssFor(key) : undefined,
    has: (_target, key) => typeof key === 'string' && key.startsWith('http'),
  },
);

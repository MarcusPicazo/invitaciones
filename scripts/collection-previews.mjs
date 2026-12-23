/**
 * Genera las miniaturas del catálogo de una colección.
 *
 *   npm run collections:previews -- <slug> [<slug> ...]
 *
 * Abre cada pieza de la demo en un celular simulado, en cada idioma, espera a
 * que termine la entrada y guarda una captura en
 * `src/collections/<slug>/preview/<pieza>.<idioma>.jpg`. También reescribe
 * `preview/index.ts`.
 *
 * Necesita la app corriendo (por defecto en http://localhost:3000; cambia con
 * la variable PREVIEW_BASE_URL). Opción: `--wait=<ms>` para esperar más o menos.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

// El álbum solo existe en las colecciones que lo declaran: las demás responden 404 y se saltan.
const PIECES = ['invitation', 'site', 'album'];
/** Los mismos idiomas que `src/i18n/locales.ts`. */
const LOCALES = ['en', 'es'];
const baseUrl = process.env.PREVIEW_BASE_URL ?? 'http://localhost:3000';
const args = process.argv.slice(2);
const wait = Number(args.find((arg) => arg.startsWith('--wait='))?.split('=')[1] ?? 9000);
const slugs = args.filter((arg) => !arg.startsWith('--'));

if (slugs.length === 0) {
  console.error('Uso: npm run collections:previews -- <slug> [<slug> ...]');
  process.exit(1);
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
});

for (const slug of slugs) {
  const folder = join(process.cwd(), 'src/collections', slug, 'preview');
  await mkdir(folder, { recursive: true });
  /** @type {Record<string, string[]>} */
  const done = Object.fromEntries(LOCALES.map((locale) => [locale, []]));

  for (const locale of LOCALES) {
    for (const piece of PIECES) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 780 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      const response = await page.goto(`${baseUrl}/demo/${locale}/${slug}/${piece}`, {
        waitUntil: 'load',
      });
      if (!response || response.status() !== 200) {
        console.warn(
          `  ${slug}/${piece} (${locale}): no existe (${response?.status() ?? 'sin respuesta'})`,
        );
        await context.close();
        continue;
      }
      await page.waitForTimeout(wait);
      await page.screenshot({
        path: join(folder, `${piece}.${locale}.jpg`),
        type: 'jpeg',
        quality: 78,
      });
      await context.close();
      done[locale].push(piece);
      console.log(`  ${slug}/${piece} (${locale}): listo`);
    }
  }

  const name = (piece, locale) => `${piece}${locale[0].toUpperCase()}${locale.slice(1)}`;
  const imports = LOCALES.flatMap((locale) =>
    done[locale].map((piece) => `import ${name(piece, locale)} from './${piece}.${locale}.jpg';`),
  ).join('\n');
  const entries = LOCALES.map(
    (locale) =>
      `  ${locale}: { ${done[locale].map((piece) => `${piece}: ${name(piece, locale)}`).join(', ')} },`,
  ).join('\n');
  await writeFile(
    join(folder, 'index.ts'),
    `import type { CollectionManifest } from '../../_contract/types';

${imports}

/** Miniaturas del catálogo. Se generan con \`npm run collections:previews -- ${slug}\`. */
export const thumbnails: CollectionManifest['thumbnails'] = {
${entries}
};
`,
  );
}

await browser.close();

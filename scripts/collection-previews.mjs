/**
 * Genera las miniaturas del catálogo de una colección.
 *
 *   npm run collections:previews -- <slug> [<slug> ...]
 *
 * Abre cada pieza de la demo en un celular simulado, espera a que termine la
 * entrada y guarda una captura en `src/collections/<slug>/preview/<pieza>.jpg`.
 * También reescribe `preview/index.ts`.
 *
 * Necesita la app corriendo (por defecto en http://localhost:3000; cambia con
 * la variable PREVIEW_BASE_URL). Opción: `--wait=<ms>` para esperar más o menos.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { chromium } from '@playwright/test';

const PIECES = ['invitation', 'site'];
const baseUrl = process.env.PREVIEW_BASE_URL ?? 'http://localhost:3000';
const args = process.argv.slice(2);
const wait = Number(args.find((arg) => arg.startsWith('--wait='))?.split('=')[1] ?? 7000);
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
  const done = [];

  for (const piece of PIECES) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 780 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    const response = await page.goto(`${baseUrl}/demo/es/${slug}/${piece}`, { waitUntil: 'load' });
    if (!response || response.status() !== 200) {
      console.warn(`  ${slug}/${piece}: no existe (${response?.status() ?? 'sin respuesta'})`);
      await context.close();
      continue;
    }
    await page.waitForTimeout(wait);
    await page.screenshot({ path: join(folder, `${piece}.jpg`), type: 'jpeg', quality: 78 });
    await context.close();
    done.push(piece);
    console.log(`  ${slug}/${piece}: listo`);
  }

  const imports = done.map((piece) => `import ${piece} from './${piece}.jpg';`).join('\n');
  await writeFile(
    join(folder, 'index.ts'),
    `import type { CollectionManifest } from '../../_contract/types';

${imports}

/** Miniaturas del catálogo. Se generan con \`npm run collections:previews -- ${slug}\`. */
export const thumbnails: CollectionManifest['thumbnails'] = { ${done.join(', ')} };
`,
  );
}

await browser.close();

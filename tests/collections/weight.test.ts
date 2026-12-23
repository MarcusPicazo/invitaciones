// @vitest-environment node
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { build } from 'esbuild';
import { describe, expect, it } from 'vitest';

import { PIECE_BUDGET, PIECE_FILES } from '@/collections/_contract/check';
import { collectionSlugs } from '@/collections/_contract/registry';
import type { CollectionManifest } from '@/collections/_contract/types';

/**
 * Peso de cada pieza (parte de `npm run collections:check`).
 *
 * Empaqueta cada pieza por separado, sin React, Next.js ni GSAP, y mide su
 * JavaScript y su CSS comprimidos. Si una pieza se pasa del presupuesto, falla.
 */

const COLLECTIONS_DIR = join(process.cwd(), 'src/collections');

const manifestModules = import.meta.glob<{ manifest: CollectionManifest }>(
  '/src/collections/*/manifest.ts',
);

const folders = [...collectionSlugs, '_template'];

describe.each(folders)('peso de %s', (folder) => {
  it('cada pieza respeta el presupuesto', async () => {
    const loader = manifestModules[`/src/collections/${folder}/manifest.ts`];
    if (!loader) throw new Error(`Falta el manifiesto de ${folder}`);
    const { manifest } = await loader();

    for (const piece of manifest.pieces) {
      const entry = join(COLLECTIONS_DIR, folder, `${PIECE_FILES[piece]}.tsx`);
      expect(existsSync(entry), `falta ${entry}`).toBe(true);

      const result = await build({
        entryPoints: [entry],
        bundle: true,
        minify: true,
        write: false,
        outdir: 'out',
        format: 'esm',
        jsx: 'automatic',
        platform: 'browser',
        target: 'es2022',
        external: ['react', 'react-dom', 'react/*', 'next/*', 'gsap', 'gsap/*', 'lenis'],
        loader: {
          '.jpg': 'empty',
          '.jpeg': 'empty',
          '.png': 'empty',
          '.webp': 'empty',
          '.avif': 'empty',
        },
        define: { 'process.env.NODE_ENV': '"production"' },
        logLevel: 'silent',
      });

      const size = (extension: string) =>
        result.outputFiles
          .filter((file) => file.path.endsWith(extension))
          .reduce((total, file) => total + gzipSync(file.contents).byteLength, 0);
      const js = size('.js');
      const css = size('.css');

      console.info(
        `  ${manifest.slug}/${piece}: JS ${(js / 1024).toFixed(1)} KB · CSS ${(css / 1024).toFixed(1)} KB (gzip)`,
      );
      expect(js, `${piece}: JavaScript de ${js} bytes`).toBeLessThanOrEqual(
        PIECE_BUDGET.jsGzipBytes,
      );
      expect(css, `${piece}: CSS de ${css} bytes`).toBeLessThanOrEqual(PIECE_BUDGET.cssGzipBytes);
    }
  });
});

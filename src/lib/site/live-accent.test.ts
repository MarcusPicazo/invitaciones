import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { AA_LARGE, AA_TEXT, contrastRatio, PALETTES } from '@/collections/_contract/palettes';
import { listCollections } from '@/collections/_contract/registry';

import { collectionLiveAccent } from './collection-accent';
import {
  BRAND_ACCENT,
  resolveLiveAccent,
  SITE_GOLD,
  SITE_INK,
  SITE_IVORY,
  toLiveAccent,
} from './live-accent';

describe('acento vivo', () => {
  it('usa los mismos colores que los tokens de site.css', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/site.css'), 'utf8').toLowerCase();
    expect(css).toContain(`--tinta: ${SITE_INK.toLowerCase()};`);
    expect(css).toContain(`--marfil: ${SITE_IVORY.toLowerCase()};`);
    expect(css).toContain(`--oro: ${SITE_GOLD.toLowerCase()};`);
  });

  it('toda paleta de la biblioteca da un acento visible y un texto legible sobre la tinta', () => {
    for (const palette of PALETTES) {
      const live = resolveLiveAccent(palette.accent, palette.accent2);
      expect(contrastRatio(live.accent, SITE_INK), palette.id).toBeGreaterThanOrEqual(AA_LARGE);
      expect(contrastRatio(live.text, SITE_INK), palette.id).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(live.on, live.accent), palette.id).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it('un acento demasiado oscuro cede al color de apoyo y el texto queda en marfil', () => {
    const wine = resolveLiveAccent('#7A1F3D', '#D9A5B3');
    expect(wine.accent).toBe('#D9A5B3');
    const alone = resolveLiveAccent('#2546C8');
    expect(contrastRatio(alone.accent, SITE_INK)).toBeGreaterThanOrEqual(AA_LARGE);
    expect([alone.accent, SITE_IVORY]).toContain(alone.text);
  });

  it('acepta un hex, el id de una paleta o nada', () => {
    expect(toLiveAccent(null)).toBe(BRAND_ACCENT);
    expect(toLiveAccent('no-existe')).toBe(BRAND_ACCENT);
    expect(toLiveAccent('#FF3FA4').accent).toBe('#FF3FA4');
    expect(toLiveAccent('neon-rosa').accent).toBe('#FF3FA4');
    expect(toLiveAccent('neon-rosa').veil).toBe('rgb(255 63 164 / 0.12)');
  });

  it('cada colección tiene un acento vivo válido con su paleta por defecto', () => {
    for (const manifest of listCollections()) {
      const live = collectionLiveAccent(manifest);
      expect(contrastRatio(live.accent, SITE_INK), manifest.slug).toBeGreaterThanOrEqual(AA_LARGE);
      expect(contrastRatio(live.text, SITE_INK), manifest.slug).toBeGreaterThanOrEqual(AA_TEXT);
    }
    const contraluz = listCollections().find((manifest) => manifest.slug === 'contraluz');
    expect(contraluz && collectionLiveAccent(contraluz).accent).toBe('#FF5A36');
    expect(contraluz && collectionLiveAccent(contraluz, 'salvia').accent).toBe('#7C8F7A');
  });
});

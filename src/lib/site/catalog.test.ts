import { describe, expect, it } from 'vitest';

import { AA_TEXT, contrastRatio } from '@/collections/_contract/palettes';
import { listCollections } from '@/collections/_contract/registry';
import { STYLE_TAGS } from '@/collections/_contract/types';

import { demoSrc, filterCards, mediaTagFor, sitePalettes, stylesFor } from './catalog';

const bySlug = (slug: string) => {
  const manifest = listCollections().find((entry) => entry.slug === slug);
  if (!manifest) throw new Error(slug);
  return manifest;
};

describe('mediaTagFor', () => {
  it('distingue video, fotos y pura ilustración', () => {
    expect(mediaTagFor(bySlug('velo').mediaSlots)).toBe('video');
    expect(mediaTagFor(bySlug('carta').mediaSlots)).toBe('photos');
    expect(mediaTagFor(bySlug('contraluz').mediaSlots)).toBe('art');
    expect(mediaTagFor([{ kind: 'audio' }, { kind: 'none' }])).toBe('art');
  });

  it('coincide con el reparto de medios del encargo de la etapa', () => {
    const tags = Object.fromEntries(
      listCollections().map((manifest) => [manifest.slug, mediaTagFor(manifest.mediaSlots)]),
    );
    for (const slug of ['velo', 'marea', 'piedra', 'neon-dulce']) expect(tags[slug]).toBe('video');
    for (const slug of ['contraluz', 'quince-vueltas']) expect(tags[slug]).toBe('art');
  });
});

describe('sitePalettes', () => {
  it('pone primero la paleta por defecto y da texto legible sobre cada fondo', () => {
    for (const manifest of listCollections()) {
      const palettes = sitePalettes(manifest, 'en');
      expect(palettes[0]?.id).toBe(manifest.defaultPalette);
      expect(palettes.length).toBeGreaterThan(0);
      for (const palette of palettes) {
        expect(contrastRatio(palette.fg, palette.bg)).toBeGreaterThanOrEqual(AA_TEXT);
        expect(palette.name).not.toBe('');
      }
    }
  });

  it('usa fondo claro en las colecciones claras y oscuro en las oscuras', () => {
    expect(sitePalettes(bySlug('velo'), 'es')[0]?.bg).toBe('#F6F1E7');
    expect(sitePalettes(bySlug('contraluz'), 'es')[0]?.bg).toBe('#0A1210');
  });
});

describe('demoSrc', () => {
  it('solo escribe lo que cambia respecto a la colección', () => {
    const defaults = { palette: 'a', font: 'f', intro: 'i' };
    expect(demoSrc('/demo/en/velo/invitation', defaults, defaults)).toBe(
      '/demo/en/velo/invitation',
    );
    expect(demoSrc('/demo/en/velo/site', { palette: 'b', font: 'f' }, defaults)).toBe(
      '/demo/en/velo/site?palette=b',
    );
    expect(demoSrc('/d', { palette: 'b', font: 'g', intro: 'j' }, defaults)).toBe(
      '/d?palette=b&font=g&intro=j',
    );
  });
});

describe('filtro del catálogo', () => {
  const cards = listCollections().map((manifest) => ({
    slug: manifest.slug,
    types: manifest.eventTypes,
    styles: manifest.style,
  }));

  it('filtra por evento y por estilo a la vez', () => {
    expect(filterCards(cards, null, null)).toHaveLength(cards.length);
    expect(filterCards(cards, 'graduation', null).map((card) => card.slug)).toEqual(['promocion']);
    expect(filterCards(cards, 'wedding', 'playa').map((card) => card.slug)).toEqual(['marea']);
    expect(filterCards(cards, 'graduation', 'playa')).toEqual([]);
  });

  it('solo ofrece los estilos que existen para ese evento', () => {
    expect(stylesFor(cards, null, STYLE_TAGS)).toEqual([...STYLE_TAGS]);
    const quince = stylesFor(cards, 'quince', STYLE_TAGS);
    expect(quince).toContain('neon');
    expect(quince).not.toContain('playa');
  });
});

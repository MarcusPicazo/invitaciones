import { describe, expect, it } from 'vitest';

import {
  AA_LARGE,
  AA_TEXT,
  checkCustomAccent,
  contrastRatio,
  deriveCustomColors,
  ensureContrast,
  hexToHsl,
  hslToHex,
  PALETTES,
  paletteVars,
  readableOn,
  resolveColors,
  resolveLibraryPalette,
  type Hex,
} from './palettes';

describe('contraste', () => {
  it('negro sobre blanco da 21 y un color consigo mismo da 1', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#C9A96E', '#C9A96E')).toBeCloseTo(1, 5);
  });

  it('convierte a HSL y de vuelta sin perder el color', () => {
    for (const hex of ['#C9A96E', '#0C1222', '#FF3FA4', '#FFFFFF', '#000000', '#7C8F7A']) {
      expect(hslToHex(hexToHsl(hex))).toBe(hex);
    }
  });

  it('ensureContrast no toca un color que ya pasa y ajusta el que no', () => {
    expect(ensureContrast('#1C1A17', '#F6F1E7')).toBe('#1C1A17');
    const adjusted = ensureContrast('#C9A96E', '#F6F1E7');
    expect(contrastRatio(adjusted, '#F6F1E7')).toBeGreaterThanOrEqual(AA_TEXT);
    // Conserva el tono: sigue siendo un dorado, solo más oscuro.
    expect(Math.abs(hexToHsl(adjusted)[0] - hexToHsl('#C9A96E')[0])).toBeLessThan(3);
  });
});

describe('biblioteca de paletas', () => {
  it('tiene 23 paletas con id único', () => {
    expect(PALETTES).toHaveLength(23);
    expect(new Set(PALETTES.map((palette) => palette.id)).size).toBe(23);
  });

  describe.each(PALETTES.map((palette) => [palette.id, palette] as const))('%s', (_id, palette) => {
    const resolved = resolveColors(palette.id, palette);
    const pairs: [string, Hex, Hex][] = [
      ['ink sobre base', resolved.ink, resolved.base],
      ['base sobre ink', resolved.base, resolved.ink],
      ['acento (texto) sobre base', resolved.accentOnBase, resolved.base],
      ['acento (texto) sobre ink', resolved.accentOnInk, resolved.ink],
      ['texto sobre acento', resolved.onAccent, resolved.accent],
      ['texto sobre apoyo', resolved.onAccent2, resolved.accent2],
      ['texto sobre tono suave', resolved.onSoft, resolved.soft],
    ];

    it.each(pairs)('%s pasa contraste AA', (_name, text, background) => {
      expect(contrastRatio(text, background)).toBeGreaterThanOrEqual(AA_TEXT);
    });

    it('el color de luz se ve sobre el fondo oscuro', () => {
      expect(contrastRatio(resolved.glow, resolved.ink)).toBeGreaterThanOrEqual(AA_LARGE);
    });
  });

  it('entrega las variables CSS de la paleta', () => {
    const vars = paletteVars(resolveLibraryPalette('salvia')!);
    expect(vars['--pal-accent']).toBe('#7C8F7A');
    expect(Object.keys(vars)).toHaveLength(11);
  });
});

describe('"Mi color"', () => {
  const samples: Hex[] = ['#0057B8', '#FFD400', '#7A0019', '#00A86B', '#FF4F00', '#101010'];

  it.each(samples)('con %s toda combinación sigue pasando AA en cada paleta', (accent) => {
    for (const palette of PALETTES) {
      const resolved = resolveColors(palette.id, deriveCustomColors(accent, palette), true);
      expect(contrastRatio(resolved.accentOnBase, resolved.base)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(resolved.accentOnInk, resolved.ink)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(resolved.onAccent, resolved.accent)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(resolved.onAccent2, resolved.accent2)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(resolved.onSoft, resolved.soft)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(resolved.glow, resolved.ink)).toBeGreaterThanOrEqual(AA_LARGE);
    }
  });

  it('conserva el tono del color elegido en los derivados', () => {
    const derived = deriveCustomColors('#0057B8', PALETTES[0]!);
    const hue = hexToHsl('#0057B8')[0];
    expect(Math.abs(hexToHsl(derived.accent2)[0] - hue)).toBeLessThan(4);
    expect(hexToHsl(derived.accent2)[2]).toBeGreaterThan(hexToHsl('#0057B8')[2]);
  });

  it('avisa y propone el más cercano si el color se pierde contra el fondo', () => {
    const tuxedo = PALETTES.find((palette) => palette.id === 'esmoquin')!;
    const check = checkCustomAccent('#141414', tuxedo, 'dark');
    expect(check.ok).toBe(false);
    expect(contrastRatio(check.suggestion!, tuxedo.ink)).toBeGreaterThanOrEqual(AA_LARGE);
    expect(checkCustomAccent('#C9A96E', tuxedo, 'dark').ok).toBe(true);
  });

  it('resolveLibraryPalette aplica el color propio', () => {
    expect(resolveLibraryPalette('salvia', '#0057B8')).toMatchObject({
      custom: true,
      accent: '#0057B8',
    });
    expect(resolveLibraryPalette('no-existe')).toBeUndefined();
  });

  it('readableOn elige entre ink y base, o negro/blanco si hace falta', () => {
    const colors = { ink: '#1C1A17' as Hex, base: '#F6F1E7' as Hex };
    expect(readableOn('#F6F1E7', colors)).toBe('#1C1A17');
    expect(readableOn('#1C1A17', colors)).toBe('#F6F1E7');
  });
});

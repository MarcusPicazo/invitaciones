import { describe, expect, it } from 'vitest';

import { locales } from '@/i18n/locales';

import {
  AA_LARGE,
  AA_TEXT,
  checkCustomAccent,
  contrastRatio,
  derivePalette,
  getLibraryPalette,
  hexToHsl,
  hexToRgb,
  hslToHex,
  isDark,
  isHexColor,
  isLibraryPalette,
  LIBRARY_PALETTES,
  libraryPaletteStyle,
  listLibraryPalettes,
  normalizeHex,
  paletteStyle,
  paletteTokens,
  readableOn,
  relativeLuminance,
  rgbToHex,
} from './palettes';

describe('utilidades de color', () => {
  it('convierte entre hex, rgb y hsl', () => {
    expect(hexToRgb('#FF5A36')).toEqual({ r: 255, g: 90, b: 54 });
    expect(rgbToHex({ r: 255, g: 90, b: 54 })).toBe('#ff5a36');
    expect(hexToHsl('#ff0000')).toEqual({ h: 0, s: 100, l: 50 });
    expect(hexToHsl('#00ff00').h).toBe(120);
    expect(hexToHsl('#0000ff').h).toBe(240);
    expect(hexToHsl('#808080').s).toBe(0);
    expect(hslToHex({ h: 0, s: 100, l: 50 })).toBe('#ff0000');
    expect(hslToHex({ h: 480, s: 100, l: 50 })).toBe('#00ff00');
  });

  it('ida y vuelta por HSL no cambia el color', () => {
    for (const palette of LIBRARY_PALETTES) {
      for (const hex of [palette.ink, palette.base, palette.accent, palette.accent2]) {
        expect(hslToHex(hexToHsl(hex))).toBe(hex.toLowerCase());
      }
    }
  });

  it('valida y normaliza colores hexadecimales', () => {
    expect(isHexColor('#C9A96E')).toBe(true);
    expect(isHexColor('c9a96e')).toBe(true);
    expect(isHexColor('#fff')).toBe(false);
    expect(isHexColor(12)).toBe(false);
    expect(normalizeHex('C9A96E')).toBe('#c9a96e');
    expect(() => normalizeHex('rojo')).toThrow();
  });

  it('calcula luminancia y contraste como WCAG', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 5);
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5);
    // Gris #767676: el más claro que pasa AA sobre blanco.
    expect(contrastRatio('#767676', '#ffffff')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#777777', '#ffffff')).toBeLessThan(4.5);
    expect(isDark('#1c1a17')).toBe(true);
    expect(isDark('#f6f1e7')).toBe(false);
  });
});

describe('readableOn', () => {
  it('devuelve el mismo color si ya pasa', () => {
    expect(readableOn('#D4B46A', '#0C1222')).toBe('#d4b46a');
  });

  it('aclara sobre fondo oscuro y oscurece sobre fondo claro, sin cambiar la tonalidad', () => {
    const onDark = readableOn('#7A1F3D', '#2A0E16');
    expect(contrastRatio(onDark, '#2A0E16')).toBeGreaterThanOrEqual(AA_TEXT);
    expect(hexToHsl(onDark).l).toBeGreaterThan(hexToHsl('#7A1F3D').l);
    expect(Math.abs(hexToHsl(onDark).h - hexToHsl('#7A1F3D').h)).toBeLessThan(3);

    const onLight = readableOn('#C9A96E', '#F6F1E7');
    expect(contrastRatio(onLight, '#F6F1E7')).toBeGreaterThanOrEqual(AA_TEXT);
    expect(hexToHsl(onLight).l).toBeLessThan(hexToHsl('#C9A96E').l);
  });

  it('se queda con el tono más cercano: un paso menos ya no pasa', () => {
    const fixed = readableOn('#C9A96E', '#F6F1E7');
    const hsl = hexToHsl(fixed);
    const almost = hslToHex({ ...hsl, l: hsl.l + 1.5 });
    expect(contrastRatio(almost, '#F6F1E7')).toBeLessThan(AA_TEXT);
  });

  it('respeta el contraste pedido y nunca falla con fondos de tono medio', () => {
    expect(contrastRatio(readableOn('#888888', '#777777', 3), '#777777')).toBeGreaterThanOrEqual(3);
    expect(readableOn('#808080', '#808080', 7)).toMatch(/^#(000000|ffffff)$/);
  });
});

describe('biblioteca de paletas', () => {
  it('tiene las 23 paletas, con id único y nombre en cada idioma', () => {
    expect(LIBRARY_PALETTES).toHaveLength(23);
    expect(new Set(LIBRARY_PALETTES.map((palette) => palette.id)).size).toBe(23);
    for (const palette of LIBRARY_PALETTES) {
      expect(palette.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      for (const locale of locales) expect(palette.name[locale]).not.toBe('');
      for (const key of ['ink', 'base', 'accent', 'accent2', 'soft'] as const) {
        expect(palette[key], `${palette.id}.${key}`).toMatch(/^#[0-9A-F]{6}$/);
      }
    }
  });

  it('se consulta por id y por tipo de evento', () => {
    expect(getLibraryPalette('salvia')?.accent).toBe('#7C8F7A');
    expect(getLibraryPalette('atardecer')).toBeUndefined();
    expect(getLibraryPalette(undefined)).toBeUndefined();
    expect(isLibraryPalette('rojo-oro')).toBe(true);
    expect(isLibraryPalette('fucsia')).toBe(false);
    expect(listLibraryPalettes()).toHaveLength(23);
    expect(listLibraryPalettes('wedding')).toHaveLength(12);
    expect(listLibraryPalettes('quince')).toHaveLength(8);
    expect(listLibraryPalettes('sweet16')).toEqual(listLibraryPalettes('quince'));
    expect(listLibraryPalettes('graduation')).toHaveLength(3);
    expect(listLibraryPalettes('other')).toHaveLength(23);
  });

  /**
   * Paletas cuyo `accent` es de tono medio: ni `ink` ni `base` llegan a 4.5
   * encima. Ahí `onAccent` es el más contrastado de los dos y se exige 3
   * (texto grande). Para texto pequeño sobre un relleno de color está
   * `accentFill`, que sí llega a 4.5. Los hex de la tabla no se tocan.
   */
  const MID_TONE_ACCENTS = ['salvia', 'rubor-terracota', 'piedra-cobre', 'esmeralda-oro'];

  it.each(LIBRARY_PALETTES.map((palette) => [palette.id, palette] as const))(
    '%s pasa contraste AA en todas sus combinaciones de texto y fondo',
    (id, palette) => {
      const tokens = paletteTokens(palette);
      expect(contrastRatio(tokens.base, tokens.ink)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(tokens.accentOnInk, tokens.ink)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(tokens.accentOnBase, tokens.base)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(tokens.accent2OnInk, tokens.ink)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(tokens.accent2OnBase, tokens.base)).toBeGreaterThanOrEqual(AA_TEXT);

      expect(contrastRatio(tokens.onSoft, tokens.soft)).toBeGreaterThanOrEqual(AA_TEXT);

      // Como relleno con texto encima, el acento siempre pasa (ajustado si hace falta).
      expect(contrastRatio(tokens.onAccent, tokens.accentFill)).toBeGreaterThanOrEqual(AA_TEXT);

      const onAccent = contrastRatio(tokens.onAccent, tokens.accent);
      expect([tokens.ink, tokens.base]).toContain(tokens.onAccent);
      if (MID_TONE_ACCENTS.includes(id)) {
        expect(onAccent).toBeGreaterThanOrEqual(AA_LARGE);
        expect(onAccent).toBeLessThan(AA_TEXT);
        expect(tokens.accentFill).not.toBe(tokens.accent);
      } else {
        expect(onAccent).toBeGreaterThanOrEqual(AA_TEXT);
        expect(tokens.accentFill).toBe(tokens.accent);
      }
    },
  );

  it('los derivados conservan el color original cuando ya pasa', () => {
    const tokens = paletteTokens(getLibraryPalette('medianoche-oro')!);
    expect(tokens.accentOnInk).toBe('#d4b46a');
    expect(tokens.accentOnBase).not.toBe('#d4b46a');
    expect(tokens.onAccent).toBe('#0c1222');
  });

  it('entrega las variables CSS para el atributo style', () => {
    const style = paletteStyle(paletteTokens(getLibraryPalette('salvia')!));
    expect(Object.keys(style)).toEqual([
      '--p-ink',
      '--p-base',
      '--p-accent',
      '--p-accent2',
      '--p-soft',
      '--p-accent-on-ink',
      '--p-accent-on-base',
      '--p-on-accent',
      '--p-accent-fill',
      '--p-accent2-on-ink',
      '--p-accent2-on-base',
      '--p-on-soft',
    ]);
    expect(style['--p-ink']).toBe('#1e2a24');
    expect(style['--p-accent']).toBe('#7c8f7a');
  });
});

describe('Mi color', () => {
  const light = getLibraryPalette('marfil-champana')!;
  const dark = getLibraryPalette('medianoche-oro')!;

  it('conserva ink y base y deriva accent2 y soft con la misma tonalidad', () => {
    const derived = derivePalette(light, '#1F6FEB');
    expect(derived.ink).toBe('#1c1a17');
    expect(derived.base).toBe('#f6f1e7');
    expect(derived.accent).toBe('#1f6feb');
    const accent = hexToHsl(derived.accent);
    const accent2 = hexToHsl(derived.accent2);
    const soft = hexToHsl(derived.soft);
    expect(Math.abs(accent2.h - accent.h)).toBeLessThan(3);
    expect(accent2.s).toBeLessThan(accent.s);
    expect(accent2.l).toBeGreaterThan(accent.l);
    expect(Math.abs(soft.h - accent.h)).toBeLessThan(4);
    expect(soft.s).toBeLessThan(accent.s);
  });

  it('deriva una soft clara u oscura según la paleta de partida', () => {
    expect(isDark(derivePalette(light, '#1F6FEB').soft)).toBe(false);
    expect(isDark(derivePalette(dark, '#1F6FEB').soft)).toBe(true);
  });

  it('la paleta derivada también pasa contraste con cualquier color', () => {
    for (const hex of ['#000000', '#ffffff', '#808080', '#ff0000', '#00ff88', '#1F6FEB']) {
      const tokens = paletteTokens(derivePalette(dark, hex));
      expect(contrastRatio(tokens.accentOnInk, tokens.ink)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(tokens.accentOnBase, tokens.base)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(tokens.accent2OnInk, tokens.ink)).toBeGreaterThanOrEqual(AA_TEXT);
      expect(contrastRatio(tokens.accent2OnBase, tokens.base)).toBeGreaterThanOrEqual(AA_TEXT);
    }
  });

  it('acepta un color que deja leer un texto encima', () => {
    expect(checkCustomAccent(light, '#7A1F3D')).toEqual({ ok: true, suggestion: '#7a1f3d' });
    expect(checkCustomAccent(light, '#FFC83D').ok).toBe(true);
  });

  it('propone el tono más cercano cuando el color no pasa', () => {
    // Verde esmeralda de tono medio: ni la tinta ni el fondo claro se leen encima.
    const emerald = getLibraryPalette('esmeralda-oro')!;
    const check = checkCustomAccent(emerald, emerald.accent);
    expect(check.ok).toBe(false);
    const best = Math.max(
      contrastRatio(check.suggestion, emerald.ink),
      contrastRatio(check.suggestion, emerald.base),
    );
    expect(best).toBeGreaterThanOrEqual(AA_TEXT);
    expect(Math.abs(hexToHsl(check.suggestion).h - hexToHsl(emerald.accent).h)).toBeLessThan(4);
    expect(Math.abs(hexToHsl(check.suggestion).l - hexToHsl(emerald.accent).l)).toBeLessThan(8);
    expect(checkCustomAccent(emerald, check.suggestion).ok).toBe(true);
  });
});

describe('libraryPaletteStyle', () => {
  it('no da variables para una paleta propia de la colección', () => {
    expect(libraryPaletteStyle('atardecer')).toBeUndefined();
    expect(libraryPaletteStyle(undefined)).toBeUndefined();
    expect(libraryPaletteStyle('atardecer', '#1F6FEB')).toBeUndefined();
  });

  it('da las variables de la paleta de biblioteca, y las de Mi color si es válido', () => {
    const plain = libraryPaletteStyle('bosque-oro');
    expect(plain?.['--p-accent']).toBe('#c8a95a');
    expect(libraryPaletteStyle('bosque-oro')).toBe(plain);
    expect(libraryPaletteStyle('bosque-oro', '#1F6FEB')?.['--p-accent']).toBe('#1f6feb');
    expect(libraryPaletteStyle('bosque-oro', '#1F6FEB')?.['--p-ink']).toBe('#0f1f18');
    expect(libraryPaletteStyle('bosque-oro', 'no-es-un-color')).toBe(plain);
  });
});

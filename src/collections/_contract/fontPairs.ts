import type { Locale } from '@/i18n/locales';

/**
 * Pares tipográficos de la plataforma (display + texto).
 *
 * Cada colección ofrece de uno a tres pares (`fontPairs` en su manifiesto) y
 * declara las fuentes con `next/font` en su `fonts.ts`, todas con
 * `preload: false`. El par activo llega al elemento raíz de la pieza como
 * `data-font-pair="<id>"` y el CSS de la colección elige las familias con
 * `[data-font-pair='<id>']`.
 */
export interface FontPair {
  id: string;
  /** Familia para títulos y nombres, como se llama en Google Fonts. */
  display: string;
  /** Familia para el texto corrido. */
  text: string;
  /** Familia extra de uso puntual (por ejemplo, solo los nombres). */
  extra?: string;
  /** `true` si el display se usa en cursiva. */
  displayItalic?: boolean;
  /** Carácter del par, para mostrarlo en el Estudio. */
  character: Record<Locale, string>;
}

export const FONT_PAIRS = [
  {
    id: 'editorial',
    display: 'Bodoni Moda',
    text: 'Hanken Grotesk',
    character: { es: 'Alto contraste, de revista', en: 'High contrast, magazine-like' },
  },
  {
    id: 'romantica',
    display: 'Cormorant Garamond',
    text: 'Figtree',
    displayItalic: true,
    character: { es: 'Clásica y suave', en: 'Classic and soft' },
  },
  {
    id: 'moderna',
    display: 'Instrument Serif',
    text: 'Instrument Sans',
    character: { es: 'Fresca, de 2026', en: 'Fresh, very 2026' },
  },
  {
    id: 'romana',
    display: 'Cinzel',
    text: 'Jost',
    character: { es: 'Arquitectónica, en mayúsculas', en: 'Architectural, all caps' },
  },
  {
    id: 'caligrafica',
    // Pinyon Script va solo en los nombres; los demás títulos, en Cormorant Garamond.
    display: 'Cormorant Garamond',
    text: 'Work Sans',
    extra: 'Pinyon Script',
    character: { es: 'Carta manuscrita', en: 'Handwritten letter' },
  },
  {
    id: 'grotesca',
    display: 'Unbounded',
    text: 'Manrope',
    character: { es: 'Audaz, para Sweet 16 y graduación', en: 'Bold, for Sweet 16 and graduation' },
  },
  {
    id: 'fiesta',
    display: 'Gloock',
    text: 'Figtree',
    character: { es: 'Festiva, la de Quince Vueltas', en: 'Festive, the Quince Vueltas one' },
  },
] as const satisfies readonly FontPair[];

export type FontPairId = (typeof FONT_PAIRS)[number]['id'];

export const FONT_PAIR_IDS = FONT_PAIRS.map((pair) => pair.id) as readonly FontPairId[];

export function isFontPairId(value: unknown): value is FontPairId {
  return typeof value === 'string' && (FONT_PAIR_IDS as readonly string[]).includes(value);
}

export function getFontPair(id: string | undefined): FontPair | undefined {
  return FONT_PAIRS.find((pair) => pair.id === id);
}

/** Familias que un par necesita, sin repetir. */
export function fontPairFamilies(pair: FontPair): string[] {
  return [...new Set([pair.display, pair.text, ...(pair.extra ? [pair.extra] : [])])];
}

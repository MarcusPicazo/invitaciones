import type { Locale } from '@/i18n/locales';

/**
 * Pares tipográficos (títulos + texto) que una colección puede ofrecer.
 *
 * Aquí solo vive la descripción: lo ligero, para el catálogo y el Estudio. Cada
 * colección carga con `next/font` (en su `fonts.ts`) las familias de los pares
 * que declara en su manifiesto, todas con `preload: false` y `display: swap`, y
 * las aplica con `[data-font-pair='<id>']` en su CSS.
 */
export interface FontPair {
  id: string;
  /** Familia de títulos (Google Fonts). */
  display: string;
  /** Familia de texto. */
  text: string;
  /** Familia extra de adorno (por ejemplo, la caligráfica de los nombres). */
  script?: string;
  /** Carácter del par, para mostrarlo en el Estudio. */
  character: Record<Locale, string>;
}

export const FONT_PAIRS: readonly FontPair[] = [
  {
    id: 'editorial',
    display: 'Bodoni Moda',
    text: 'Hanken Grotesk',
    character: { es: 'Alto contraste, de revista', en: 'High contrast, magazine feel' },
  },
  {
    id: 'romantica',
    display: 'Cormorant Garamond',
    text: 'Figtree',
    character: { es: 'Clásica y suave', en: 'Classic and soft' },
  },
  {
    id: 'moderna',
    display: 'Instrument Serif',
    text: 'Instrument Sans',
    character: { es: 'Fresca y actual', en: 'Fresh and current' },
  },
  {
    id: 'romana',
    display: 'Cinzel',
    text: 'Jost',
    character: { es: 'Arquitectónica, en mayúsculas', en: 'Architectural, all caps' },
  },
  {
    id: 'caligrafica',
    display: 'Cormorant Garamond',
    text: 'Work Sans',
    script: 'Pinyon Script',
    character: { es: 'Carta manuscrita', en: 'Handwritten letter' },
  },
  {
    id: 'grotesca',
    display: 'Unbounded',
    text: 'Manrope',
    character: { es: 'Audaz y juvenil', en: 'Bold and young' },
  },
  {
    id: 'fiesta',
    display: 'Gloock',
    text: 'Figtree',
    character: { es: 'Festiva, con carácter', en: 'Festive, full of character' },
  },
];

const byId = new Map(FONT_PAIRS.map((pair) => [pair.id, pair]));

export const fontPairIds = FONT_PAIRS.map((pair) => pair.id);

export function getFontPair(id: string | undefined): FontPair | undefined {
  return id ? byId.get(id) : undefined;
}

/** Familias que una colección debe cargar para ofrecer estos pares. */
export function familiesFor(ids: readonly string[]): string[] {
  const families = new Set<string>();
  for (const id of ids) {
    const pair = byId.get(id);
    if (!pair) continue;
    families.add(pair.display);
    families.add(pair.text);
    if (pair.script) families.add(pair.script);
  }
  return [...families];
}

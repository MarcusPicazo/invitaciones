import type { Locale } from '@/i18n/locales';

/**
 * Biblioteca de paletas de la plataforma y utilidades de color.
 *
 * Cada paleta tiene cinco valores: `ink` (texto o fondo oscuro), `base` (fondo
 * claro), `accent` (color de firma), `accent2` (apoyo) y `soft` (tono suave
 * para fondos secundarios). Cada colección decide cómo los usa: una colección
 * oscura pinta el fondo con `ink` y una clara con `base`.
 *
 * Este archivo viaja dentro de cada pieza (lo usa `PieceRoot`), así que no
 * depende de nada: ni de Zod ni de librerías de color.
 */

export interface PaletteColors {
  /** Texto, o fondo de una colección oscura. */
  ink: string;
  /** Fondo claro, o texto de una colección oscura. */
  base: string;
  /** Color de firma. */
  accent: string;
  /** Color de apoyo. */
  accent2: string;
  /** Tono suave para fondos secundarios. Puede ser claro u oscuro. */
  soft: string;
}

/** Tipo de evento para el que se sugiere una paleta (todas se pueden usar en cualquiera). */
export type PaletteEventType = 'wedding' | 'quince' | 'graduation';

export interface LibraryPalette extends PaletteColors {
  id: string;
  name: Record<Locale, string>;
  eventType: PaletteEventType;
}

const palette = (
  eventType: PaletteEventType,
  id: string,
  es: string,
  en: string,
  ink: string,
  base: string,
  accent: string,
  accent2: string,
  soft: string,
): LibraryPalette => ({ id, name: { es, en }, eventType, ink, base, accent, accent2, soft });

/** Las 23 paletas de la biblioteca, en el orden en que se ofrecen. */
export const LIBRARY_PALETTES: readonly LibraryPalette[] = [
  // ── Bodas ─────────────────────────────────────────────────────────────────
  palette(
    'wedding',
    'marfil-champana',
    'Marfil y champaña',
    'Ivory & Champagne',
    '#1C1A17',
    '#F6F1E7',
    '#C9A96E',
    '#8C7A5B',
    '#EFE6D6',
  ),
  palette(
    'wedding',
    'salvia',
    'Salvia',
    'Sage',
    '#1E2A24',
    '#F3F4EE',
    '#7C8F7A',
    '#B9A77A',
    '#E3E8DC',
  ),
  palette(
    'wedding',
    'rubor-terracota',
    'Rubor y terracota',
    'Blush & Terracotta',
    '#2B1A17',
    '#FBF3EE',
    '#C96A4F',
    '#E8B4A6',
    '#F4E1DA',
  ),
  palette(
    'wedding',
    'medianoche-oro',
    'Medianoche y oro',
    'Midnight & Gold',
    '#0C1222',
    '#F2EEE6',
    '#D4B46A',
    '#6C7A99',
    '#1A2340',
  ),
  palette(
    'wedding',
    'vino-rosa-viejo',
    'Vino y rosa viejo',
    'Wine & Dusty Rose',
    '#2A0E16',
    '#F7EEF0',
    '#7A1F3D',
    '#D9A5B3',
    '#4A1A2C',
  ),
  palette(
    'wedding',
    'azul-polvo-plata',
    'Azul polvo y plata',
    'Dusty Blue & Silver',
    '#1B2430',
    '#F2F5F8',
    '#8FA8C8',
    '#C5CCD6',
    '#E1E8F0',
  ),
  palette(
    'wedding',
    'bosque-oro',
    'Bosque y oro',
    'Forest & Gold',
    '#0F1F18',
    '#F1EFE6',
    '#C8A95A',
    '#4F7A5E',
    '#1C3328',
  ),
  palette(
    'wedding',
    'arena-coral',
    'Arena y coral',
    'Sand & Coral',
    '#2A2320',
    '#F8F2E8',
    '#E8846A',
    '#2E6F8E',
    '#F0E4D2',
  ),
  palette(
    'wedding',
    'lavanda-perla',
    'Lavanda y gris perla',
    'Lavender & Pearl',
    '#231F2E',
    '#F6F4F9',
    '#9B8BC4',
    '#CFC9DA',
    '#ECE8F3',
  ),
  palette(
    'wedding',
    'esmoquin',
    'Esmoquin',
    'Tuxedo',
    '#0B0B0B',
    '#FFFFFF',
    '#C9A96E',
    '#6B6B6B',
    '#EFEFEF',
  ),
  palette(
    'wedding',
    'durazno-oliva',
    'Durazno y oliva',
    'Peach & Olive',
    '#26231B',
    '#FBF4EC',
    '#F0A98A',
    '#8A8F5C',
    '#F5E6D8',
  ),
  palette(
    'wedding',
    'piedra-cobre',
    'Piedra y cobre',
    'Stone & Copper',
    '#1F1D1B',
    '#EDE9E3',
    '#B5704A',
    '#8E8A82',
    '#DDD7CE',
  ),
  // ── XV años y Sweet 16 ────────────────────────────────────────────────────
  palette(
    'quince',
    'oro-rosa-perla',
    'Oro rosa y perla',
    'Rose Gold & Pearl',
    '#2B1B1E',
    '#FBF5F3',
    '#D9A08F',
    '#EBD0C8',
    '#F6E9E5',
  ),
  palette(
    'quince',
    'lila-plata',
    'Lila y plata',
    'Lilac & Silver',
    '#231B33',
    '#F7F4FB',
    '#B59BDA',
    '#D2D2DC',
    '#EDE7F6',
  ),
  palette(
    'quince',
    'rojo-oro',
    'Rojo y oro',
    'Red & Gold',
    '#1E0A0C',
    '#FBF3EE',
    '#B5121B',
    '#D4A64A',
    '#3A1013',
  ),
  palette(
    'quince',
    'azul-rey-plata',
    'Azul rey y plata',
    'Royal Blue & Silver',
    '#0B1540',
    '#F3F5FA',
    '#2546C8',
    '#C9CED8',
    '#16246A',
  ),
  palette(
    'quince',
    'esmeralda-oro',
    'Esmeralda y oro',
    'Emerald & Gold',
    '#07231B',
    '#F2F5F1',
    '#0E8A5F',
    '#D4B46A',
    '#0D3B2E',
  ),
  palette(
    'quince',
    'neon-rosa',
    'Rosa neón y negro',
    'Neon Pink & Black',
    '#0A0A0A',
    '#FFF4FA',
    '#FF3FA4',
    '#7CF5E6',
    '#1A1A1A',
  ),
  palette(
    'quince',
    'menta-lila',
    'Menta y lila',
    'Mint & Lilac',
    '#1B2A28',
    '#F2FBF8',
    '#5FE0C0',
    '#C7A7F5',
    '#E0F7F0',
  ),
  palette(
    'quince',
    'sol-violeta',
    'Sol y violeta',
    'Sun & Violet',
    '#1D1333',
    '#FFF9E8',
    '#FFC83D',
    '#6A3FD9',
    '#FFF1C9',
  ),
  // ── Graduación ────────────────────────────────────────────────────────────
  palette(
    'graduation',
    'marino-oro',
    'Marino y oro',
    'Navy & Gold',
    '#0E1A33',
    '#F4F2EC',
    '#D4B46A',
    '#5B6B8F',
    '#18264A',
  ),
  palette(
    'graduation',
    'vino-crema',
    'Vino y crema',
    'Wine & Cream',
    '#2C0F17',
    '#F8F2EA',
    '#8A1E3C',
    '#D6B98A',
    '#45182A',
  ),
  palette(
    'graduation',
    'grafito-blanco',
    'Grafito y blanco',
    'Graphite & White',
    '#141414',
    '#FFFFFF',
    '#E8E8E8',
    '#FF4F00',
    '#2A2A2A',
  ),
];

const BY_ID = new Map(LIBRARY_PALETTES.map((entry) => [entry.id, entry]));

export function getLibraryPalette(id: string | undefined): LibraryPalette | undefined {
  return id === undefined ? undefined : BY_ID.get(id);
}

export function isLibraryPalette(id: unknown): boolean {
  return typeof id === 'string' && BY_ID.has(id);
}

/**
 * Paletas de la biblioteca. Con `eventType`, solo las sugeridas para ese tipo
 * de evento (Sweet 16 comparte las de XV años).
 */
export function listLibraryPalettes(
  eventType?: PaletteEventType | 'sweet16' | 'other',
): LibraryPalette[] {
  if (!eventType || eventType === 'other') return [...LIBRARY_PALETTES];
  const group = eventType === 'sweet16' ? 'quince' : eventType;
  return LIBRARY_PALETTES.filter((entry) => entry.eventType === group);
}

// ── Utilidades de color ─────────────────────────────────────────────────────

export interface Rgb {
  /** 0 a 255. */
  r: number;
  g: number;
  b: number;
}

export interface Hsl {
  /** Tonalidad, 0 a 360. */
  h: number;
  /** Saturación, 0 a 100. */
  s: number;
  /** Luminosidad, 0 a 100. */
  l: number;
}

const HEX = /^#?([0-9a-f]{6})$/i;

/** `true` si es un color `#RRGGBB` (con o sin `#`). */
export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX.test(value);
}

/** Deja el color como `#rrggbb` en minúsculas. Lanza un error si no es un hex de 6 dígitos. */
export function normalizeHex(value: string): string {
  const match = HEX.exec(value);
  if (!match) throw new Error(`Color no válido: "${value}" (se espera #RRGGBB)`);
  return `#${(match[1] as string).toLowerCase()}`;
}

export function hexToRgb(hex: string): Rgb {
  const value = parseInt(normalizeHex(hex).slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function rgbToHex({ r, g, b }: Rgb): string {
  const channel = (value: number) => clamp(Math.round(value), 0, 255).toString(16).padStart(2, '0');
  return `#${channel(r)}${channel(g)}${channel(b)}`;
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const l = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return { h: 0, s: 0, l: l * 100 };
  const s = delta / (1 - Math.abs(2 * l - 1));
  let h: number;
  if (max === red) h = ((green - blue) / delta) % 6;
  else if (max === green) h = (blue - red) / delta + 2;
  else h = (red - green) / delta + 4;
  return { h: (h * 60 + 360) % 360, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const saturation = clamp(s, 0, 100) / 100;
  const lightness = clamp(l, 0, 100) / 100;
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const sector = (((h % 360) + 360) % 360) / 60;
  const x = chroma * (1 - Math.abs((sector % 2) - 1));
  const m = lightness - chroma / 2;
  const [red, green, blue] =
    sector < 1
      ? [chroma, x, 0]
      : sector < 2
        ? [x, chroma, 0]
        : sector < 3
          ? [0, chroma, x]
          : sector < 4
            ? [0, x, chroma]
            : sector < 5
              ? [x, 0, chroma]
              : [chroma, 0, x];
  return { r: (red + m) * 255, g: (green + m) * 255, b: (blue + m) * 255 };
}

export function hexToHsl(hex: string): Hsl {
  return rgbToHsl(hexToRgb(hex));
}

export function hslToHex(hsl: Hsl): string {
  return rgbToHex(hslToRgb(hsl));
}

/** Luminancia relativa de WCAG 2: 0 (negro) a 1 (blanco). */
export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** Razón de contraste de WCAG 2 entre dos colores: de 1 a 21. */
export function contrastRatio(a: string, b: string): number {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

/** Contraste mínimo AA para texto normal, y para texto grande o elementos gráficos. */
export const AA_TEXT = 4.5;
export const AA_LARGE = 3;

/** `true` si el color es oscuro (un texto claro se lee mejor encima). */
export function isDark(hex: string): boolean {
  return contrastRatio(hex, '#ffffff') >= contrastRatio(hex, '#000000');
}

/**
 * El tono más cercano a `color` (misma tonalidad y saturación, otra
 * luminosidad) que cumple `passes`. Prueba pasos de medio punto hacia arriba y
 * hacia abajo y se queda con el primero que pasa. Si ninguno pasa, `undefined`.
 */
function nearestTone(color: string, passes: (candidate: string) => boolean): string | undefined {
  const hsl = hexToHsl(color);
  for (let step = 0.5; step <= 100; step += 0.5) {
    const candidates = [hsl.l + step, hsl.l - step]
      .filter((lightness) => lightness >= 0 && lightness <= 100)
      .map((lightness) => hslToHex({ ...hsl, l: lightness }))
      .filter(passes);
    if (candidates.length > 0) return candidates[0];
  }
  return undefined;
}

/**
 * Devuelve `color` si ya se lee sobre `background`; si no, el tono más cercano
 * (misma tonalidad y saturación, variando la luminosidad hacia donde mejora)
 * que alcanza el contraste pedido.
 */
export function readableOn(color: string, background: string, minRatio: number = AA_TEXT): string {
  const start = normalizeHex(color);
  const surface = normalizeHex(background);
  if (contrastRatio(start, surface) >= minRatio) return start;
  // Solo tiene sentido alejarse del fondo: más claro sobre oscuro y al revés.
  const lighten = isDark(surface);
  const startLightness = hexToHsl(start).l;
  const found = nearestTone(start, (candidate) => {
    const lightness = hexToHsl(candidate).l;
    if (lighten ? lightness < startLightness : lightness > startLightness) return false;
    return contrastRatio(candidate, surface) >= minRatio;
  });
  // Un fondo de tono medio puede no dejar pasar a nadie: queda blanco o negro.
  return found ?? (lighten ? '#ffffff' : '#000000');
}

// ── Valores listos para usar ────────────────────────────────────────────────

/** Los cinco valores de la paleta más los derivados que ya pasan contraste como texto. */
export interface PaletteTokens extends PaletteColors {
  /** `accent` legible como texto sobre `ink`. */
  accentOnInk: string;
  /** `accent` legible como texto sobre `base`. */
  accentOnBase: string;
  /** `ink` o `base`: el que más contrasta como texto sobre `accent`. */
  onAccent: string;
  /**
   * `accent` como relleno de un botón o una banda con texto `onAccent` encima.
   * Es el mismo `accent` salvo cuando es de tono medio y ni `ink` ni `base`
   * se leen bien sobre él: entonces es su tono más cercano que sí lo permite.
   */
  accentFill: string;
  /** `accent2` legible como texto sobre `ink`. */
  accent2OnInk: string;
  /** `accent2` legible como texto sobre `base`. */
  accent2OnBase: string;
  /** `ink` o `base`: el que más contrasta como texto sobre `soft` (que puede ser clara u oscura). */
  onSoft: string;
}

export function paletteTokens(colors: PaletteColors): PaletteTokens {
  const ink = normalizeHex(colors.ink);
  const base = normalizeHex(colors.base);
  const accent = normalizeHex(colors.accent);
  const accent2 = normalizeHex(colors.accent2);
  const soft = normalizeHex(colors.soft);
  const onAccent = contrastRatio(ink, accent) >= contrastRatio(base, accent) ? ink : base;
  return {
    ink,
    base,
    accent,
    accent2,
    soft,
    accentOnInk: readableOn(accent, ink),
    accentOnBase: readableOn(accent, base),
    onAccent,
    accentFill: readableOn(accent, onAccent),
    accent2OnInk: readableOn(accent2, ink),
    accent2OnBase: readableOn(accent2, base),
    onSoft: contrastRatio(ink, soft) >= contrastRatio(base, soft) ? ink : base,
  };
}

/** Nombres de las variables CSS que reciben las colecciones en modo `tokens`. */
export type PaletteStyle = Record<
  | '--p-ink'
  | '--p-base'
  | '--p-accent'
  | '--p-accent2'
  | '--p-soft'
  | '--p-accent-on-ink'
  | '--p-accent-on-base'
  | '--p-on-accent'
  | '--p-accent-fill'
  | '--p-accent2-on-ink'
  | '--p-accent2-on-base'
  | '--p-on-soft',
  string
>;

/** Variables CSS de una paleta, para el atributo `style` del elemento raíz de la pieza. */
export function paletteStyle(tokens: PaletteTokens): PaletteStyle {
  return {
    '--p-ink': tokens.ink,
    '--p-base': tokens.base,
    '--p-accent': tokens.accent,
    '--p-accent2': tokens.accent2,
    '--p-soft': tokens.soft,
    '--p-accent-on-ink': tokens.accentOnInk,
    '--p-accent-on-base': tokens.accentOnBase,
    '--p-on-accent': tokens.onAccent,
    '--p-accent-fill': tokens.accentFill,
    '--p-accent2-on-ink': tokens.accent2OnInk,
    '--p-accent2-on-base': tokens.accent2OnBase,
    '--p-on-soft': tokens.onSoft,
  };
}

// ── "Mi color" ──────────────────────────────────────────────────────────────

/**
 * Paleta con el color que eligió el cliente. Conserva `ink` y `base` de la
 * paleta de partida, usa `customAccent` como `accent` y deriva los otros dos
 * en HSL: misma tonalidad, menos saturación y más luz. Si la `soft` de la
 * paleta de partida es oscura, la nueva también lo es.
 */
export function derivePalette(base: PaletteColors, customAccent: string): PaletteColors {
  const accent = normalizeHex(customAccent);
  const { h, s, l } = hexToHsl(accent);
  const accent2 = hslToHex({ h, s: s * 0.55, l: clamp(l + 18, 62, 86) });
  const soft = isDark(base.soft)
    ? hslToHex({ h, s: clamp(s * 0.5, 0, 45), l: 16 })
    : hslToHex({ h, s: clamp(s * 0.5, 0, 45), l: 93 });
  return { ink: normalizeHex(base.ink), base: normalizeHex(base.base), accent, accent2, soft };
}

export interface CustomAccentCheck {
  /** `true` si el color sirve tal cual. */
  ok: boolean;
  /** El ajuste más cercano que sí pasa. Igual al color si `ok` es `true`. */
  suggestion: string;
}

/**
 * Revisa el color propio del cliente contra la paleta de partida. Pasa si un
 * texto en `ink` o en `base` se lee encima (contraste AA): así los botones y
 * bandas de color siempre tienen un texto legible. Si no pasa, propone el tono
 * más cercano (misma tonalidad y saturación) que sí.
 */
export function checkCustomAccent(base: PaletteColors, hex: string): CustomAccentCheck {
  const accent = normalizeHex(hex);
  const passes = (candidate: string) =>
    Math.max(contrastRatio(candidate, base.ink), contrastRatio(candidate, base.base)) >= AA_TEXT;
  if (passes(accent)) return { ok: true, suggestion: accent };
  return { ok: false, suggestion: nearestTone(accent, passes) ?? accent };
}

// ── Lo que usa `PieceRoot` ──────────────────────────────────────────────────

const styleCache = new Map<string, PaletteStyle>();

/**
 * Variables CSS para una paleta de la biblioteca, con "Mi color" si llega uno
 * válido. `undefined` si la paleta no es de la biblioteca (es propia de la
 * colección y sus colores viven en su CSS).
 */
export function libraryPaletteStyle(
  paletteId: string | undefined,
  customAccent?: string,
): PaletteStyle | undefined {
  const library = getLibraryPalette(paletteId);
  if (!library) return undefined;
  const custom = isHexColor(customAccent) ? normalizeHex(customAccent) : undefined;
  const key = custom ? `${library.id}|${custom}` : library.id;
  let style = styleCache.get(key);
  if (!style) {
    style = paletteStyle(paletteTokens(custom ? derivePalette(library, custom) : library));
    // "Mi color" puede cambiar muchas veces en el Estudio: la memoria no crece sin límite.
    if (styleCache.size > 200) styleCache.clear();
    styleCache.set(key, style);
  }
  return style;
}

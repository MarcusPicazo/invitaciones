import type { Locale } from '@/i18n/locales';

import type { EventType } from './schema';

/**
 * Biblioteca de paletas de la plataforma.
 *
 * Cada paleta tiene cinco valores con un papel fijo:
 *
 * - `ink`     texto, o fondo de las colecciones oscuras
 * - `base`    fondo claro, o texto de las colecciones oscuras
 * - `accent`  color de firma
 * - `accent2` color de apoyo
 * - `soft`    tono suave para fondos secundarios
 *
 * Cada colección decide cómo los reparte en sus propias variables CSS. Llegan a
 * la pieza como `--pal-*` (ver `paletteVars`), junto con colores ya ajustados
 * para leerse: `--pal-accent-on-base`, `--pal-accent-on-ink`, `--pal-on-accent`…
 * Una prueba comprueba que toda combinación texto/fondo pasa contraste AA.
 *
 * Este archivo es puro y ligero: lo usan el servidor, el Estudio y las piezas.
 */

export type Hex = `#${string}`;

export interface PaletteColors {
  ink: Hex;
  base: Hex;
  accent: Hex;
  accent2: Hex;
  soft: Hex;
}

export const PALETTE_ROLES = ['ink', 'base', 'accent', 'accent2', 'soft'] as const;
export type PaletteRole = (typeof PALETTE_ROLES)[number];

export interface LibraryPalette extends PaletteColors {
  id: string;
  name: Record<Locale, string>;
  /** Tipos de evento para los que se sugiere. */
  eventTypes: readonly EventType[];
}

const WEDDING = ['wedding'] as const;
const QUINCE = ['quince', 'sweet16'] as const;
const GRADUATION = ['graduation'] as const;

const palette = (
  id: string,
  es: string,
  en: string,
  eventTypes: readonly EventType[],
  [ink, base, accent, accent2, soft]: [Hex, Hex, Hex, Hex, Hex],
): LibraryPalette => ({ id, name: { es, en }, eventTypes, ink, base, accent, accent2, soft });

export const PALETTES: readonly LibraryPalette[] = [
  // ── Bodas ───────────────────────────────────────────────────────────────
  palette('marfil-champana', 'Marfil y champaña', 'Ivory & Champagne', WEDDING, [
    '#1C1A17',
    '#F6F1E7',
    '#C9A96E',
    '#8C7A5B',
    '#EFE6D6',
  ]),
  palette('salvia', 'Salvia', 'Sage', WEDDING, [
    '#1E2A24',
    '#F3F4EE',
    '#7C8F7A',
    '#B9A77A',
    '#E3E8DC',
  ]),
  palette('rubor-terracota', 'Rubor y terracota', 'Blush & Terracotta', WEDDING, [
    '#2B1A17',
    '#FBF3EE',
    '#C96A4F',
    '#E8B4A6',
    '#F4E1DA',
  ]),
  palette('medianoche-oro', 'Medianoche y oro', 'Midnight & Gold', WEDDING, [
    '#0C1222',
    '#F2EEE6',
    '#D4B46A',
    '#6C7A99',
    '#1A2340',
  ]),
  palette('vino-rosa-viejo', 'Vino y rosa viejo', 'Wine & Dusty Rose', WEDDING, [
    '#2A0E16',
    '#F7EEF0',
    '#7A1F3D',
    '#D9A5B3',
    '#4A1A2C',
  ]),
  palette('azul-polvo-plata', 'Azul polvo y plata', 'Dusty Blue & Silver', WEDDING, [
    '#1B2430',
    '#F2F5F8',
    '#8FA8C8',
    '#C5CCD6',
    '#E1E8F0',
  ]),
  palette('bosque-oro', 'Bosque y oro', 'Forest & Gold', WEDDING, [
    '#0F1F18',
    '#F1EFE6',
    '#C8A95A',
    '#4F7A5E',
    '#1C3328',
  ]),
  palette('arena-coral', 'Arena y coral', 'Sand & Coral', WEDDING, [
    '#2A2320',
    '#F8F2E8',
    '#E8846A',
    '#2E6F8E',
    '#F0E4D2',
  ]),
  palette('lavanda-perla', 'Lavanda y gris perla', 'Lavender & Pearl', WEDDING, [
    '#231F2E',
    '#F6F4F9',
    '#9B8BC4',
    '#CFC9DA',
    '#ECE8F3',
  ]),
  palette('esmoquin', 'Esmoquin', 'Tuxedo', WEDDING, [
    '#0B0B0B',
    '#FFFFFF',
    '#C9A96E',
    '#6B6B6B',
    '#EFEFEF',
  ]),
  palette('durazno-oliva', 'Durazno y oliva', 'Peach & Olive', WEDDING, [
    '#26231B',
    '#FBF4EC',
    '#F0A98A',
    '#8A8F5C',
    '#F5E6D8',
  ]),
  palette('piedra-cobre', 'Piedra y cobre', 'Stone & Copper', WEDDING, [
    '#1F1D1B',
    '#EDE9E3',
    '#B5704A',
    '#8E8A82',
    '#DDD7CE',
  ]),
  // ── XV años y Sweet 16 ──────────────────────────────────────────────────
  palette('oro-rosa-perla', 'Oro rosa y perla', 'Rose Gold & Pearl', QUINCE, [
    '#2B1B1E',
    '#FBF5F3',
    '#D9A08F',
    '#EBD0C8',
    '#F6E9E5',
  ]),
  palette('lila-plata', 'Lila y plata', 'Lilac & Silver', QUINCE, [
    '#231B33',
    '#F7F4FB',
    '#B59BDA',
    '#D2D2DC',
    '#EDE7F6',
  ]),
  palette('rojo-oro', 'Rojo y oro', 'Red & Gold', QUINCE, [
    '#1E0A0C',
    '#FBF3EE',
    '#B5121B',
    '#D4A64A',
    '#3A1013',
  ]),
  palette('azul-rey-plata', 'Azul rey y plata', 'Royal Blue & Silver', QUINCE, [
    '#0B1540',
    '#F3F5FA',
    '#2546C8',
    '#C9CED8',
    '#16246A',
  ]),
  palette('esmeralda-oro', 'Esmeralda y oro', 'Emerald & Gold', QUINCE, [
    '#07231B',
    '#F2F5F1',
    '#0E8A5F',
    '#D4B46A',
    '#0D3B2E',
  ]),
  palette('neon-rosa', 'Rosa neón y negro', 'Neon Pink & Black', QUINCE, [
    '#0A0A0A',
    '#FFF4FA',
    '#FF3FA4',
    '#7CF5E6',
    '#1A1A1A',
  ]),
  palette('menta-lila', 'Menta y lila', 'Mint & Lilac', QUINCE, [
    '#1B2A28',
    '#F2FBF8',
    '#5FE0C0',
    '#C7A7F5',
    '#E0F7F0',
  ]),
  palette('sol-violeta', 'Sol y violeta', 'Sun & Violet', QUINCE, [
    '#1D1333',
    '#FFF9E8',
    '#FFC83D',
    '#6A3FD9',
    '#FFF1C9',
  ]),
  // ── Graduación ──────────────────────────────────────────────────────────
  palette('marino-oro', 'Marino y oro', 'Navy & Gold', GRADUATION, [
    '#0E1A33',
    '#F4F2EC',
    '#D4B46A',
    '#5B6B8F',
    '#18264A',
  ]),
  palette('vino-crema', 'Vino y crema', 'Wine & Cream', GRADUATION, [
    '#2C0F17',
    '#F8F2EA',
    '#8A1E3C',
    '#D6B98A',
    '#45182A',
  ]),
  palette('grafito-blanco', 'Grafito y blanco', 'Graphite & White', GRADUATION, [
    '#141414',
    '#FFFFFF',
    '#E8E8E8',
    '#FF4F00',
    '#2A2A2A',
  ]),
];

const byId = new Map(PALETTES.map((entry) => [entry.id, entry]));

export const libraryPaletteIds = PALETTES.map((entry) => entry.id);

export function getLibraryPalette(id: string | undefined): LibraryPalette | undefined {
  return id ? byId.get(id) : undefined;
}

export function isLibraryPalette(id: unknown): id is string {
  return typeof id === 'string' && byId.has(id);
}

// ── Color: conversiones y contraste ───────────────────────────────────────

export const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function isHex(value: unknown): value is Hex {
  return typeof value === 'string' && HEX_PATTERN.test(value);
}

type Rgb = [number, number, number];
type Hsl = [number, number, number];

export function hexToRgb(hex: string): Rgb {
  const value = Number.parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rgbToHex([r, g, b]: Rgb): Hex {
  const part = (channel: number) =>
    Math.round(Math.min(255, Math.max(0, channel)))
      .toString(16)
      .padStart(2, '0');
  return `#${part(r)}${part(g)}${part(b)}`.toUpperCase() as Hex;
}

/** Tono (0–360), saturación y luz (0–1). */
export function hexToHsl(hex: string): Hsl {
  const [r, g, b] = hexToRgb(hex).map((channel) => channel / 255) as Rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const light = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return [0, 0, light];
  const saturation = delta / (1 - Math.abs(2 * light - 1));
  let hue: number;
  if (max === r) hue = ((g - b) / delta) % 6;
  else if (max === g) hue = (b - r) / delta + 2;
  else hue = (r - g) / delta + 4;
  return [(hue * 60 + 360) % 360, saturation, light];
}

export function hslToHex([hue, saturation, light]: Hsl): Hex {
  const chroma = (1 - Math.abs(2 * light - 1)) * saturation;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = light - chroma / 2;
  const sector = Math.floor(hue / 60) % 6;
  const [r, g, b] = [
    [chroma, x, 0],
    [x, chroma, 0],
    [0, chroma, x],
    [0, x, chroma],
    [x, 0, chroma],
    [chroma, 0, x],
  ][sector] as Rgb;
  return rgbToHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
}

/** Luminancia relativa (WCAG 2). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contraste WCAG entre dos colores (1 a 21). */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Contraste mínimo AA para texto normal y para texto grande o piezas de interfaz. */
export const AA_TEXT = 4.5;
export const AA_LARGE = 3;

/**
 * El color más parecido a `color` que alcanza `target` de contraste sobre
 * `background`: conserva tono y saturación y mueve solo la luz, lo justo.
 */
export function ensureContrast(color: string, background: string, target = AA_TEXT): Hex {
  if (contrastRatio(color, background) >= target) return color.toUpperCase() as Hex;
  const [hue, saturation, light] = hexToHsl(color);
  const darkBackground = luminance(background) < 0.18;
  // Sobre fondo oscuro se aclara; sobre fondo claro se oscurece.
  for (let step = 1; step <= 100; step += 1) {
    const next = darkBackground ? light + (1 - light) * (step / 100) : light * (1 - step / 100);
    const candidate = hslToHex([hue, saturation, next]);
    if (contrastRatio(candidate, background) >= target) return candidate;
  }
  return darkBackground ? '#FFFFFF' : '#000000';
}

/**
 * Color de texto para escribir sobre `background`: `ink` o `base`, el que se
 * lea mejor; si ninguno llega a AA, negro o blanco.
 */
export function readableOn(background: string, colors: Pick<PaletteColors, 'ink' | 'base'>): Hex {
  const candidates: Hex[] = [colors.ink, colors.base];
  const best = candidates.sort(
    (a, b) => contrastRatio(b, background) - contrastRatio(a, background),
  )[0] as Hex;
  if (contrastRatio(best, background) >= AA_TEXT) return best;
  return contrastRatio('#000000', background) >= contrastRatio('#FFFFFF', background)
    ? '#000000'
    : '#FFFFFF';
}

// ── Lo que recibe una pieza ───────────────────────────────────────────────

/** Paleta resuelta: los cinco valores y los colores ya ajustados para leerse. */
export interface ResolvedPalette extends PaletteColors {
  id: string;
  /** `true` si el anfitrión puso su propio color de firma ("Mi color"). */
  custom: boolean;
  /** Acento apto para texto sobre `base` y sobre `ink`. */
  accentOnBase: Hex;
  accentOnInk: Hex;
  /** Texto sobre un fondo de color: `ink`, `base`, negro o blanco. */
  onAccent: Hex;
  onAccent2: Hex;
  onSoft: Hex;
  /**
   * Color "de luz" sobre el fondo oscuro: el acento, o el de apoyo si el acento
   * es demasiado oscuro para verse sobre `ink` (por ejemplo, un vino).
   */
  glow: Hex;
}

export function resolveColors(id: string, colors: PaletteColors, custom = false): ResolvedPalette {
  const glow =
    contrastRatio(colors.accent, colors.ink) >= AA_LARGE
      ? colors.accent
      : contrastRatio(colors.accent2, colors.ink) >= AA_LARGE
        ? colors.accent2
        : ensureContrast(colors.accent, colors.ink, AA_LARGE);
  return {
    id,
    custom,
    ...colors,
    accentOnBase: ensureContrast(colors.accent, colors.base),
    accentOnInk: ensureContrast(colors.accent, colors.ink),
    onAccent: readableOn(colors.accent, colors),
    onAccent2: readableOn(colors.accent2, colors),
    onSoft: readableOn(colors.soft, colors),
    glow,
  };
}

/**
 * "Mi color": el anfitrión elige el color de firma y la plataforma deriva el de
 * apoyo y el tono suave con el mismo tono, menos saturación y más luz. `ink` y
 * `base` salen de la paleta de partida. Si la paleta de partida tiene el tono
 * suave oscuro (paletas nocturnas), el derivado también es oscuro.
 */
export function deriveCustomColors(accent: Hex, from: PaletteColors): PaletteColors {
  const [hue, saturation, light] = hexToHsl(accent);
  const darkSoft = luminance(from.soft) < 0.18;
  return {
    ink: from.ink,
    base: from.base,
    accent: accent.toUpperCase() as Hex,
    accent2: hslToHex([hue, saturation * 0.55, Math.min(0.82, light + (1 - light) * 0.45)]),
    soft: darkSoft
      ? hslToHex([hue, Math.min(saturation, 0.45), 0.16])
      : hslToHex([hue, saturation * 0.4, 0.93]),
  };
}

export interface CustomAccentCheck {
  /** `true` si el color se distingue del fondo principal de la colección. */
  ok: boolean;
  /** Contraste del color contra ese fondo. */
  ratio: number;
  /** Si no pasa, el color más cercano que sí. */
  suggestion?: Hex;
}

/**
 * Revisa "Mi color" contra el fondo principal de la colección (`ink` en las
 * oscuras, `base` en las claras). Debe verse como pieza grande: contraste 3:1.
 */
export function checkCustomAccent(
  accent: Hex,
  from: PaletteColors,
  tone: 'dark' | 'light',
): CustomAccentCheck {
  const background = tone === 'dark' ? from.ink : from.base;
  const ratio = contrastRatio(accent, background);
  if (ratio >= AA_LARGE) return { ok: true, ratio };
  return { ok: false, ratio, suggestion: ensureContrast(accent, background, AA_LARGE) };
}

/** Paleta de la biblioteca lista para pintar, con "Mi color" si viene. */
export function resolveLibraryPalette(
  id: string | undefined,
  customAccent?: string,
): ResolvedPalette | undefined {
  const found = getLibraryPalette(id);
  if (!found) return undefined;
  if (isHex(customAccent)) {
    return resolveColors(found.id, deriveCustomColors(customAccent, found), true);
  }
  return resolveColors(found.id, found);
}

/** Variables CSS que la pieza pone en su elemento raíz. */
export function paletteVars(resolved: ResolvedPalette): Record<`--pal-${string}`, string> {
  return {
    '--pal-ink': resolved.ink,
    '--pal-base': resolved.base,
    '--pal-accent': resolved.accent,
    '--pal-accent2': resolved.accent2,
    '--pal-soft': resolved.soft,
    '--pal-accent-on-base': resolved.accentOnBase,
    '--pal-accent-on-ink': resolved.accentOnInk,
    '--pal-on-accent': resolved.onAccent,
    '--pal-on-accent2': resolved.onAccent2,
    '--pal-on-soft': resolved.onSoft,
    '--pal-glow': resolved.glow,
  };
}

/** Los cinco colores en el orden del selector: del más oscuro al tono suave. */
export function paletteSwatches(colors: PaletteColors): Hex[] {
  return [colors.ink, colors.base, colors.accent, colors.accent2, colors.soft];
}

import { clamp } from './easings';

/**
 * Cuentas de `BigWord`: ancho aproximado de la palabra (para fijar el tamaño de
 * letra sin medir en el navegador), piezas del revelado y su escalonado.
 */

const NARROW = new Set(Array.from("iíìïlj.,;:'’!¡·|1"));
const SLIM = new Set(Array.from('trfI'));
const WIDE = new Set(Array.from('mwMWœæ@'));

export interface EmOptions {
  /** Cursiva: suele ser un poco más angosta. */
  italic?: boolean;
  /** `letter-spacing` en `em`. */
  tracking?: number;
  /** Cuánto más ancha (> 1) o angosta (< 1) es la familia respecto a una serif de texto. */
  ratio?: number;
}

/**
 * Ancho aproximado de un texto en `em`: letras angostas, anchas, mayúsculas,
 * cifras y el resto, calibrado por lo alto (con el peso más grueso). No es exacto (cada familia es distinta): `ratio` lo ajusta
 * y `BigWord` deja un margen de aire.
 */
export function estimateEm(
  text: string,
  { italic = false, tracking = 0, ratio = 1 }: EmOptions = {},
): number {
  let width = 0;
  const glyphs = Array.from(text);
  for (const glyph of glyphs) {
    if (glyph === ' ' || glyph === '\u00a0') width += 0.26;
    else if (NARROW.has(glyph)) width += 0.29;
    else if (SLIM.has(glyph)) width += 0.4;
    else if (WIDE.has(glyph)) width += 0.86;
    else if (/\d/.test(glyph)) width += 0.58;
    else if (glyph !== glyph.toLowerCase()) width += 0.72;
    else width += 0.55;
  }
  return Math.max(0.5, width * ratio * (italic ? 0.95 : 1) + tracking * glyphs.length);
}

/** Tamaño del remate respecto a la palabra: pequeño debajo, igual en el mismo renglón. */
export const flourishScale = (wanted: number | undefined, inline = false) =>
  clamp(Number.isFinite(wanted) ? (wanted as number) : inline ? 1 : 0.42, 0.15, 1);

/**
 * Ancho (en `em` de la palabra) que hay que reservar para la palabra y su
 * remate: el del renglón más ancho más un 6 % de aire. Con el remate en el
 * mismo renglón, la suma. `flourishSize` es el tamaño del remate (1 = igual).
 */
export function bigWordEm(
  text: string,
  flourish: string | undefined,
  options: EmOptions & { inline?: boolean; flourishSize?: number } = {},
): number {
  const scale = flourishScale(options.flourishSize, options.inline);
  const word = estimateEm(text, { ...options, italic: false });
  const tail = flourish ? estimateEm(flourish, { ...options, italic: true }) * scale : 0;
  const widest = options.inline && flourish ? word + 0.26 + tail : Math.max(word, tail);
  return Number((widest * 1.06).toFixed(3));
}

export type BigWordReveal = 'chars' | 'words' | 'none';

export interface BigWordPiece {
  text: string;
  /** Un espacio: no se anima ni cuenta para el escalonado. */
  space: boolean;
  /** Posición en el escalonado (los espacios repiten la de la pieza anterior). */
  index: number;
}

/** Parte un renglón en letras o palabras, conservando los espacios. `start` continúa la cuenta. */
export function splitPieces(text: string, by: BigWordReveal, start = 0): BigWordPiece[] {
  if (by === 'none') return text ? [{ text, space: false, index: start }] : [];
  const parts = by === 'words' ? text.split(/(\s+)/) : graphemes(text);
  let index = start;
  const pieces: BigWordPiece[] = [];
  for (const part of parts) {
    if (!part) continue;
    const space = /^\s+$/.test(part);
    pieces.push({ text: part, space, index: space ? Math.max(start, index - 1) : index });
    if (!space) index += 1;
  }
  return pieces;
}

/** Letras como las ve quien lee: una vocal con acento compuesto no se parte en dos. */
function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (item) => item.segment);
  }
  return Array.from(text);
}

/** Piezas animadas (sin contar espacios). */
export const pieceCount = (pieces: readonly BigWordPiece[]) =>
  pieces.reduce((count, piece) => count + (piece.space ? 0 : 1), 0);

/**
 * Milisegundos entre una pieza y la siguiente: 55 ms por letra (110 por
 * palabra), pero el conjunto nunca tarda más de 700 ms en arrancar.
 */
export function revealStagger(count: number, by: BigWordReveal): number {
  if (count <= 1 || by === 'none') return 0;
  const each = by === 'words' ? 110 : 55;
  return Math.round(Math.min(each, 700 / (count - 1)));
}

/** Peso de fuente válido (1–1000), o el respaldo. */
export const weightValue = (wanted: number | undefined, fallback: number) =>
  Math.round(clamp(Number.isFinite(wanted) ? (wanted as number) : fallback, 1, 1000));

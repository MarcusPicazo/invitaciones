import { BASE_DURATION, clamp, durationFor } from './easings';
import type { MotionLevel } from './levels';

/** En qué piezas se parte el texto. */
export type SplitBy = 'chars' | 'words' | 'lines';

/**
 * Tipos que se piden a SplitText. Las letras siempre van dentro de palabras
 * (el texto nunca se corta a media palabra) y la máscara necesita líneas.
 */
export function splitTypes(by: SplitBy, mask: boolean): string {
  const types: string[] = [];
  if (by === 'lines' || mask) types.push('lines');
  if (by !== 'lines') types.push('words');
  if (by === 'chars') types.push('chars');
  return types.join(',');
}

const EACH: Record<SplitBy, number> = { chars: 0.028, words: 0.07, lines: 0.12 };
const SPAN: Record<SplitBy, number> = { chars: 0.9, words: 1, lines: 0.8 };

/**
 * Segundos entre una pieza y la siguiente. Los textos largos no tardan más: el
 * escalonado total tiene tope, así que cada pieza sale más seguida.
 */
export function staggerEach(count: number, by: SplitBy, level: MotionLevel): number {
  if (count <= 1) return 0;
  const each = Math.min(EACH[by], SPAN[by] / (count - 1));
  return Math.round(durationFor(level, each) * 10000) / 10000;
}

/** Segundos que tarda en entrar cada pieza. */
export function pieceDuration(by: SplitBy, level: MotionLevel, requested?: number): number {
  const base = requested ?? (by === 'lines' ? BASE_DURATION * 1.7 : BASE_DURATION * 1.35);
  return durationFor(level, base);
}

/** Juego de signos por defecto del efecto "decode". */
export const SCRAMBLE_CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export type ScrambleState = 'hidden' | 'scrambling' | 'settled';

/** Parte del avance en la que cada letra pasa revuelta antes de asentarse. */
const SCRAMBLE_WINDOW = 0.35;

/**
 * Estado de la letra `index` de `total` para un avance (0–1): primero no se ve,
 * luego muestra signos al azar y al final se asienta en su letra. Las letras se
 * asientan de izquierda a derecha.
 */
export function scrambleState(index: number, total: number, progress: number): ScrambleState {
  const p = clamp(progress);
  if (p >= 1) return 'settled';
  const start = total <= 1 ? 0 : (index / (total - 1)) * (1 - SCRAMBLE_WINDOW);
  if (p <= start) return 'hidden';
  return p >= start + SCRAMBLE_WINDOW ? 'settled' : 'scrambling';
}

/**
 * Signo que muestra la letra `index` en el cuadro `frame`. Es determinista (sin
 * `Math.random`): el mismo cuadro siempre da el mismo signo.
 */
export function scrambleGlyph(index: number, frame: number, charset = SCRAMBLE_CHARSET): string {
  const glyphs = Array.from(charset);
  if (glyphs.length === 0) return '';
  // Mezcla de enteros (xorshift) para que letras vecinas no cambien al unísono.
  let hash = (Math.imul(index + 1, 374761393) ^ Math.imul(frame + 1, 668265263)) >>> 0;
  hash ^= hash << 13;
  hash ^= hash >>> 17;
  hash ^= hash << 5;
  return glyphs[(hash >>> 0) % glyphs.length] ?? '';
}

/** Texto que se ve en cada letra para un avance: `null` si todavía no se ve. */
export function scrambleFrame(
  chars: readonly string[],
  progress: number,
  frame: number,
  charset = SCRAMBLE_CHARSET,
): (string | null)[] {
  return chars.map((char, index) => {
    const state = scrambleState(index, chars.length, progress);
    if (state === 'hidden') return null;
    return state === 'settled' ? char : scrambleGlyph(index, frame, charset);
  });
}

/** `true` si la entrada cuenta como "ya entró" para un elemento observado. */
export function hasEntered(
  ratio: number,
  threshold: number,
  visibleHeight: number,
  rootHeight: number,
): boolean {
  // Un bloque más alto que la pantalla nunca llega al umbral: basta media pantalla.
  return ratio >= threshold || (rootHeight > 0 && visibleHeight >= rootHeight * 0.5);
}

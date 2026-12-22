/**
 * Títulos que se ajustan al ancho (el nombre de la festejada, los días que faltan).
 *
 * El tamaño de letra sale de una sola cuenta: `ancho disponible × factor`, donde
 * `factor = proporción / ancho del renglón más largo (en em)`. El ancho
 * disponible lo pone CSS con unidades de contenedor, así que el título sigue al
 * ancho de la pantalla sin JavaScript. Aquí se calcula el factor: primero una
 * estimación (sirve en el servidor) y luego la medida real en el navegador.
 *
 * Un nombre corto ocupa un renglón. Uno muy largo se reparte en dos o tres
 * renglones parejos en vez de encogerse hasta ser ilegible.
 */

/** Un renglón más ancho que esto (en em) se parte, si hay palabras para hacerlo. */
const SPLIT_ABOVE_EM = 6.2;
/** Espacio entre palabras, en em. */
export const SPACE_EM = 0.19;

/** Ancho del renglón más largo al repartir las palabras, en orden, en `lines` renglones. */
export function widestLine(words: readonly number[], lines: number): number {
  if (words.length === 0) return 0;
  const fits = (limit: number) => {
    let used = 1;
    let current = 0;
    for (const word of words) {
      if (word > limit) return false;
      const next = current === 0 ? word : current + SPACE_EM + word;
      if (next > limit) {
        used += 1;
        current = word;
      } else {
        current = next;
      }
    }
    return used <= lines;
  };
  let low = Math.max(...words);
  let high = words.reduce((sum, word) => sum + word, 0) + SPACE_EM * (words.length - 1);
  for (let i = 0; i < 24 && high - low > 0.005; i++) {
    const middle = (low + high) / 2;
    if (fits(middle)) high = middle;
    else low = middle;
  }
  return high;
}

export interface FitPlan {
  lines: number;
  /** Ancho del renglón más largo, en em. */
  width: number;
}

/** Decide en cuántos renglones va el texto y cuánto mide el más largo. */
export function planFit(words: readonly number[], maxLines: number): FitPlan {
  const limit = Math.max(1, Math.min(maxLines, words.length));
  let plan: FitPlan = { lines: 1, width: widestLine(words, 1) };
  for (let lines = 2; lines <= limit && plan.width > SPLIT_ABOVE_EM; lines++) {
    plan = { lines, width: widestLine(words, lines) };
  }
  return plan;
}

// Anchos aproximados por letra (en em), medidos sobre las fuentes de la colección.
const DISPLAY_NARROW = /[fijlIJ1.,:;'’!¡\-íÍ]/u;
const DISPLAY_SEMI = /[rstvxyzS&?¿]/u;
const DISPLAY_WIDE = /[mwMWDGOQÓ]/u;

function displayCharEm(char: string): number {
  if (DISPLAY_NARROW.test(char)) return 0.31;
  if (DISPLAY_SEMI.test(char)) return 0.47;
  if (DISPLAY_WIDE.test(char)) return 0.92;
  return char === char.toLowerCase() ? 0.6 : 0.72;
}

/**
 * Ancho estimado de una palabra, en em. Se queda un poco largo a propósito:
 * antes de medir es mejor un título algo chico que uno que se salga.
 */
export function estimateWordEm(word: string, family: 'display' | 'label'): number {
  const chars = Array.from(word);
  if (family === 'label') return chars.length * 0.9;
  // Los títulos llevan `letter-spacing: -0.025em`.
  return chars.reduce((sum, char) => sum + displayCharEm(char) - 0.025, 0) * 1.03;
}

export function estimateFit(text: string, family: 'display' | 'label', maxLines: number): FitPlan {
  const words = text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => estimateWordEm(word, family));
  return planFit(words.length > 0 ? words : [1], maxLines);
}

/** Mide las palabras ya pintadas (`[data-word]`) y devuelve el plan real. */
export function measureFit(element: HTMLElement, maxLines: number): FitPlan | null {
  const fontSize = parseFloat(getComputedStyle(element).fontSize);
  if (!fontSize) return null;
  const words = Array.from(element.querySelectorAll<HTMLElement>('[data-word]'))
    .map((word) => word.offsetWidth / fontSize)
    .filter((width) => width > 0);
  if (words.length === 0) return null;
  return planFit(words, maxLines);
}

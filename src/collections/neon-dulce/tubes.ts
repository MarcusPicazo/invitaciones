/**
 * Encendido del letrero de neón: funciones puras, sin DOM.
 *
 * El nombre se enciende tubo por tubo (letra por letra) y cada tubo parpadea
 * antes de quedarse prendido, como un neón frío. Al final todo el letrero da
 * un último tirón de luz.
 */

/** Tramo de la apertura (0–1) en el que se van encendiendo los tubos. */
export const LIGHT_FROM = 0.06;
export const LIGHT_UNTIL = 0.7;
/** Cuánto dura el parpadeo de un tubo, en avance de la apertura. */
export const FLICKER_SPAN = 0.13;
/** Tirón final: todo el letrero baja un instante y vuelve. */
const SURGE = [0.78, 0.82] as const;

/**
 * Parpadeos posibles: brillo en cada décimo del tramo de encendido. Cada uno
 * tiene al menos una caída: el tubo prende, se arrepiente y vuelve a prender.
 */
const PATTERNS: readonly (readonly number[])[] = [
  [0.9, 0.9, 0.1, 0.1, 1, 0.3, 1, 1, 1, 1],
  [0.6, 0.05, 0.05, 1, 1, 0.2, 0.2, 1, 1, 1],
  [1, 0.15, 0.8, 0.8, 0.1, 1, 1, 0.4, 1, 1],
];

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** En qué punto de la apertura empieza a encenderse el tubo `index` de `count`. */
export function tubeStart(index: number, count: number): number {
  const span = LIGHT_UNTIL - LIGHT_FROM - FLICKER_SPAN;
  return LIGHT_FROM + (count <= 1 ? 0 : (index / (count - 1)) * span);
}

/**
 * Brillo (0 apagado, 1 encendido) del tubo `index` de `count` cuando la
 * apertura va en `progress` (0–1).
 */
export function tubeGlow(progress: number, index: number, count: number): number {
  const p = clamp01(progress);
  if (p >= 1) return 1;
  const local = (p - tubeStart(index, count)) / FLICKER_SPAN;
  if (local < 0) return 0;
  if (local < 1) {
    const pattern = PATTERNS[index % PATTERNS.length] as readonly number[];
    return pattern[Math.min(pattern.length - 1, Math.floor(local * pattern.length))] as number;
  }
  return p >= SURGE[0] && p < SURGE[1] ? 0.45 : 1;
}

/** Cuánto se ve lo demás del letrero (fecha, lugar): entra cuando el nombre ya prendió. */
export function restReveal(progress: number): number {
  return clamp01((clamp01(progress) - 0.82) / 0.14);
}

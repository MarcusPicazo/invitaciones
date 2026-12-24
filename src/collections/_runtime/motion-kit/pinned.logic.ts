import { clamp } from './easings';

/** Alto mínimo de ventana (px) para fijar: por debajo, la escena no cabría entera. */
export const PINNED_MIN_HEIGHT = 500;

/** Pantallas de scroll que una escena pasa fijada: entre media y ocho. Por defecto, 2. */
export const pinnedLength = (wanted: number | undefined) =>
  clamp(Number.isFinite(wanted) ? (wanted as number) : 2, 0.5, 8);

/** Marcas válidas: números entre 0 y 1, en orden y sin repetir. */
export function cleanMarks(marks: readonly number[] | undefined): number[] {
  if (!marks) return [];
  const valid = marks.filter((mark) => Number.isFinite(mark)).map((mark) => clamp(mark));
  return [...new Set(valid)].sort((a, b) => a - b);
}

/**
 * Puntos (0–1 del tramo fijado) donde el scroll "aterriza" en celular.
 * - `true`: el principio, cada marca y el final.
 * - un número `n`: `n` tramos iguales (n + 1 puntos, de 2 a 12 tramos).
 * - `false` o nada: ninguno.
 */
export function snapPoints(
  snap: boolean | number | undefined,
  marks: readonly number[] | undefined,
): number[] {
  if (!snap) return [];
  if (typeof snap === 'number') {
    const parts = Math.round(clamp(Number.isFinite(snap) ? snap : 2, 2, 12));
    return Array.from({ length: parts + 1 }, (_, index) => Number((index / parts).toFixed(4)));
  }
  return [...new Set([0, ...cleanMarks(marks), 1])];
}

/** Avance de un tramo `[start, end]` dentro del avance total (para repartir una escena en actos). */
export function actProgress(progress: number, start: number, end: number): number {
  if (end <= start) return progress >= end ? 1 : 0;
  return clamp((progress - start) / (end - start));
}

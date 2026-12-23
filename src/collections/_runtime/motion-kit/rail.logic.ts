import { clamp, progressIn } from './easings';

/** Posiciones (px desde el inicio del documento) de los capítulos de una barra. */
export interface RailMetrics {
  /** Inicio de cada capítulo, en orden. */
  tops: readonly number[];
  /** Final del último capítulo. */
  end: number;
}

/** Fracción de la pantalla (desde arriba) donde está la "línea de lectura". */
export const READING_LINE = 0.4;

/** Capítulo en el que está la línea de lectura: el último que ya empezó. `-1` antes del primero. */
export function activeChapter(tops: readonly number[], line: number): number {
  let active = -1;
  tops.forEach((top, index) => {
    if (line >= top) active = index;
  });
  return active;
}

/** Posición (0–1) de la marca de un capítulo: las marcas van repartidas por igual. */
export const markOffset = (index: number, count: number) => (count <= 0 ? 0 : index / count);

/**
 * Llenado (0–1) de la barra. Cada capítulo ocupa un tramo igual de la barra y
 * se llena según cuánto se ha recorrido de ese capítulo, así el llenado toca
 * cada marca justo cuando su capítulo empieza.
 */
export function railFill({ tops, end }: RailMetrics, line: number): number {
  const count = tops.length;
  if (count === 0) return 0;
  const active = activeChapter(tops, line);
  if (active < 0) return 0;
  const start = tops[active] ?? 0;
  const finish = tops[active + 1] ?? end;
  return clamp((active + progressIn(line, start, finish)) / count);
}

/** Llenado por pasos (nivel `minimo`): hasta la marca del capítulo activo. */
export function steppedFill(active: number, count: number): number {
  if (count <= 0 || active < 0) return 0;
  return clamp(markOffset(active, count));
}

/** La barra solo se ve mientras sus capítulos pasan por la pantalla. */
export function railVisible(
  { tops, end }: RailMetrics,
  scroll: number,
  viewportHeight: number,
): boolean {
  const first = tops[0];
  if (first === undefined) return false;
  return scroll + viewportHeight * 0.75 >= first && scroll + viewportHeight * 0.25 <= end;
}

/** Rellena los capítulos que no se encontraron en la página con la posición del anterior. */
export function fillMissing(tops: readonly (number | null)[]): number[] {
  const result: number[] = [];
  tops.forEach((top, index) => {
    result.push(top ?? result[index - 1] ?? 0);
  });
  return result;
}

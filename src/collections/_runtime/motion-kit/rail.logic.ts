import { clamp } from './easings';

export interface RailPosition {
  /** Índice del capítulo en curso (-1 si aún no empieza el primero). */
  active: number;
  /** Avance de 0 a 1 entre el inicio del primer capítulo y el final del recorrido. */
  progress: number;
}

/**
 * Capítulo en curso y avance de la barra.
 *
 * @param tops Posición (px desde el inicio del documento) donde empieza cada capítulo, en orden.
 * @param position Punto de lectura: scroll más una fracción de la pantalla.
 * @param end Posición donde termina el último capítulo.
 */
export function railPosition(tops: readonly number[], position: number, end: number): RailPosition {
  const first = tops[0];
  if (first === undefined) return { active: -1, progress: 0 };
  let active = -1;
  for (let index = 0; index < tops.length; index += 1) {
    if (position >= (tops[index] ?? Infinity)) active = index;
  }
  const span = end - first;
  return { active, progress: span > 0 ? clamp((position - first) / span) : 0 };
}

/**
 * Avance "a saltos" para el nivel `minimo`: la barra llega justo al capítulo en
 * curso, sin seguir al scroll.
 */
export function steppedProgress(active: number, count: number): number {
  if (count <= 1) return active >= 0 ? 1 : 0;
  return clamp(active / (count - 1));
}

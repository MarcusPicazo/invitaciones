import { clamp } from './easings';

/**
 * Ancla más cercana a la posición actual del scroll.
 *
 * @param positions Posición (px) de cada ancla, en cualquier orden.
 * @param scrollY Scroll actual.
 * @param maxDistance Solo se "aterriza" si el ancla está a esta distancia o menos.
 * @returns Índice del ancla, o -1 si ninguna está lo bastante cerca o ya se está sobre una.
 */
export function nearestAnchor(
  positions: readonly number[],
  scrollY: number,
  maxDistance = Infinity,
): number {
  let best = -1;
  let bestDistance = Infinity;
  positions.forEach((position, index) => {
    const distance = Math.abs(position - scrollY);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  // A menos de 2 px ya está en el ancla: no hay nada que corregir.
  return bestDistance <= maxDistance && bestDistance > 2 ? best : -1;
}

/** Siguiente ancla hacia abajo (para el modo Cine), o -1 si ya no hay. */
export function nextAnchor(positions: readonly number[], scrollY: number): number {
  let best = -1;
  let bestPosition = Infinity;
  positions.forEach((position, index) => {
    if (position > scrollY + 2 && position < bestPosition) {
      best = index;
      bestPosition = position;
    }
  });
  return best;
}

/**
 * Segundos que tarda el modo Cine en recorrer una distancia: velocidad
 * constante de lectura, con piso y techo para que ni salte ni se eternice.
 */
export function cineDuration(distancePx: number, pxPerSecond = 260, min = 1.2, max = 9): number {
  if (pxPerSecond <= 0) return min;
  return Math.round(clamp(Math.abs(distancePx) / pxPerSecond, min, max) * 100) / 100;
}

/** Posición de scroll de un ancla: su borde superior, sin pasarse del final del documento. */
export function anchorPosition(top: number, scrollY: number, maxScroll: number): number {
  return clamp(Math.round(top + scrollY), 0, Math.max(0, maxScroll));
}

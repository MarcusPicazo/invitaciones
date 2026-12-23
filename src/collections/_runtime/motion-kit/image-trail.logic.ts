import type { MotionLevel } from '../../_contract/motion-level';

/** Número de `<img>` que se reciclan. Nunca hay más que estos en el DOM. */
export const TRAIL_POOL_SIZE = 12;

/** Tamaño del pool por nivel: `suave` la mitad, `minimo` ninguno. */
export function trailPoolSize(level: MotionLevel): number {
  if (level === 'minimo') return 0;
  return level === 'suave' ? TRAIL_POOL_SIZE / 2 : TRAIL_POOL_SIZE;
}

export interface TrailPoint {
  x: number;
  y: number;
}

/**
 * `true` si el puntero ya se alejó lo suficiente de la última foto como para
 * soltar otra. Sin foto previa, siempre.
 */
export function shouldSpawn(
  last: TrailPoint | undefined,
  point: TrailPoint,
  threshold: number,
): boolean {
  if (!last) return true;
  return Math.hypot(point.x - last.x, point.y - last.y) >= threshold;
}

/** Siguiente posición de un contador circular (pool o lista de fotos). */
export function nextSlot(current: number, size: number): number {
  return size <= 0 ? 0 : (current + 1) % size;
}

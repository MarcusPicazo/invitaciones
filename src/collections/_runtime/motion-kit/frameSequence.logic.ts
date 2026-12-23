import { clamp } from './easings';
import type { MotionLevel } from './levels';

/**
 * Lógica de `FrameSequence`, sin DOM: qué cuadro toca según el scroll, en qué
 * orden se piden y cuál se pinta mientras el exacto no llega.
 */

/** Cada cuántos cuadros se usa uno: todos en `cine`, uno de cada dos en `suave`. */
export function frameStride(level: MotionLevel): number {
  return level === 'suave' ? 2 : 1;
}

/**
 * Cuadro (0 … `count - 1`) para un avance de scroll 0–1. Con `stride` mayor
 * que 1 solo devuelve cuadros múltiplos de `stride`.
 */
export function frameForProgress(progress: number, count: number, stride = 1): number {
  const total = Math.floor(count);
  if (!(total > 1)) return 0;
  const step = Math.max(1, Math.floor(stride));
  const exact = clamp(Number.isFinite(progress) ? progress : 0) * (total - 1);
  const last = Math.floor((total - 1) / step) * step;
  return Math.min(last, Math.round(exact / step) * step);
}

/**
 * Orden en que se piden los cuadros: primero el inicial, luego uno de cada
 * `step` (una pasada gruesa que ya permite recorrer toda la secuencia) y al
 * final el resto, en orden. Con `stride` mayor que 1 se saltan los que no se usan.
 */
export function preloadOrder(count: number, step: number, stride = 1): number[] {
  const total = Math.max(0, Math.floor(count));
  const every = Math.max(1, Math.floor(stride));
  const coarse = Math.max(every, Math.floor(step / every) * every);
  const order: number[] = [];
  const seen = new Uint8Array(total);
  const take = (index: number) => {
    if (index < 0 || index >= total || seen[index]) return;
    seen[index] = 1;
    order.push(index);
  };
  take(0);
  for (let index = coarse; index < total; index += coarse) take(index);
  // El último cuadro útil va en la pasada gruesa: es donde la secuencia termina.
  take(Math.floor((total - 1) / every) * every);
  for (let index = 0; index < total; index += every) take(index);
  return order;
}

/** El cuadro ya cargado más cercano a `index` (el anterior gana los empates), o −1 si no hay ninguno. */
export function nearestLoaded(loaded: ArrayLike<number | boolean>, index: number): number {
  const total = loaded.length;
  if (total === 0) return -1;
  const wanted = Math.min(total - 1, Math.max(0, Math.round(index)));
  for (let distance = 0; distance < total; distance += 1) {
    const before = wanted - distance;
    if (before >= 0 && loaded[before]) return before;
    const after = wanted + distance;
    if (after < total && loaded[after]) return after;
  }
  return -1;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Dónde dibujar una imagen de `source` dentro de `target` para cubrirlo (`cover`) o caber entera (`contain`). */
export function fitRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  fit: 'cover' | 'contain' = 'cover',
): Rect {
  if (!(sourceWidth > 0) || !(sourceHeight > 0)) {
    return { x: 0, y: 0, width: targetWidth, height: targetHeight };
  }
  const scaleX = targetWidth / sourceWidth;
  const scaleY = targetHeight / sourceHeight;
  const scale = fit === 'cover' ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  return { x: (targetWidth - width) / 2, y: (targetHeight - height) / 2, width, height };
}

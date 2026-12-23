import type { MotionLevel } from '../../_contract/motion-level';

import { clamp } from './easings';

/** Cada cuántos cuadros se usa uno: `suave` usa la mitad de la secuencia. */
export function frameStride(level: MotionLevel): number {
  return level === 'suave' ? 2 : 1;
}

/**
 * Cuadro que toca para un avance de scroll de 0 a 1.
 *
 * @param start Primer cuadro del tramo (incluido).
 * @param end Último cuadro del tramo (incluido).
 * @param stride Con 2, solo cuadros pares respecto a `start` (menos descargas).
 */
export function frameAt(progress: number, start: number, end: number, stride = 1): number {
  const span = Math.max(0, end - start);
  const step = Math.max(1, Math.floor(stride));
  const raw = Math.round(clamp(progress) * span);
  return start + Math.min(span - (span % step), Math.round(raw / step) * step);
}

export interface PreloadOptions {
  /** Paso de la primera pasada "gruesa". Por defecto 8. */
  coarse?: number;
  /** Cuadros a cada lado del actual que se piden enseguida. Por defecto 6. */
  window?: number;
  /** Solo cuadros múltiplos de este paso (ver `frameStride`). */
  stride?: number;
}

/**
 * Orden en que conviene descargar los cuadros ("precarga por rangos").
 *
 * 1. El cuadro actual.
 * 2. Su vecindario (±`window`), del más cercano al más lejano.
 * 3. Una pasada gruesa de toda la secuencia (uno de cada `coarse`), para que
 *    un scroll rápido siempre tenga algo cercano que mostrar.
 * 4. El resto, alejándose del actual.
 *
 * Devuelve cada cuadro una sola vez.
 */
export function preloadPlan(
  start: number,
  end: number,
  current: number,
  options: PreloadOptions = {},
): number[] {
  const stride = Math.max(1, Math.floor(options.stride ?? 1));
  const coarse = Math.max(1, Math.floor(options.coarse ?? 8)) * stride;
  const reach = Math.max(0, Math.floor(options.window ?? 6)) * stride;
  if (end < start) return [];

  const all: number[] = [];
  for (let frame = start; frame <= end; frame += stride) all.push(frame);
  const here = clamp(current, start, end);
  const byDistance = (a: number, b: number) => Math.abs(a - here) - Math.abs(b - here) || a - b;

  const seen = new Set<number>();
  const plan: number[] = [];
  const add = (frames: number[]) => {
    for (const frame of frames) {
      if (seen.has(frame)) continue;
      seen.add(frame);
      plan.push(frame);
    }
  };

  const sorted = all.slice().sort(byDistance);
  add(sorted.slice(0, 1));
  add(sorted.filter((frame) => Math.abs(frame - here) <= reach));
  add(all.filter((frame) => (frame - start) % coarse === 0 || frame === all[all.length - 1]));
  add(sorted);
  return plan;
}

/** El cuadro ya descargado más cercano a `index`, o -1 si no hay ninguno. */
export function nearestLoaded(index: number, loaded: Iterable<number>): number {
  let best = -1;
  let bestDistance = Infinity;
  for (const frame of loaded) {
    const distance = Math.abs(frame - index);
    if (distance < bestDistance || (distance === bestDistance && frame < best)) {
      best = frame;
      bestDistance = distance;
    }
  }
  return best;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Dónde dibujar una imagen dentro de un lienzo para que lo cubra o quepa entera. */
export function fitRect(
  image: { width: number; height: number },
  canvas: { width: number; height: number },
  fit: 'cover' | 'contain',
  focal: { x: number; y: number } = { x: 0.5, y: 0.5 },
): Rect {
  if (image.width <= 0 || image.height <= 0) return { x: 0, y: 0, width: 0, height: 0 };
  const ratios = [canvas.width / image.width, canvas.height / image.height] as const;
  const scale = fit === 'cover' ? Math.max(...ratios) : Math.min(...ratios);
  const width = image.width * scale;
  const height = image.height * scale;
  return {
    // `+ 0` evita el cero negativo cuando el punto focal está en el borde.
    x: (canvas.width - width) * clamp(focal.x) + 0,
    y: (canvas.height - height) * clamp(focal.y) + 0,
    width,
    height,
  };
}

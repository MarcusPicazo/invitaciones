import { clamp } from './easings';

/** Cuánto hay que desplazar la pista para ver su final. */
export const trackDistance = (stripWidth: number, viewportWidth: number) =>
  Math.max(0, Math.round(stripWidth - viewportWidth));

/** Una parada a menos de esto del final se funde con el final: evita pasos de unos pocos píxeles. */
export const END_SNAP = 48;

/**
 * Posición de scroll (o desplazamiento) con la que cada elemento queda al
 * inicio de la pista. Las últimas se topan con el final del recorrido.
 */
export function itemStops(lefts: readonly number[], distance: number): number[] {
  const end = Math.max(0, distance);
  return lefts.map((left) => {
    const stop = clamp(Math.round(left), 0, end);
    return stop >= end - END_SNAP ? end : stop;
  });
}

/** Índice del elemento cuya parada queda más cerca de `position`. */
export function nearestIndex(stops: readonly number[], position: number): number {
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  stops.forEach((stop, index) => {
    const distance = Math.abs(stop - position);
    // Con empate gana el primero: varias tarjetas finales comparten la última parada.
    if (distance < bestDistance - 0.5) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

/**
 * Parada a la que lleva "siguiente" (`delta = 1`) o "anterior" (`-1`) desde
 * `position`. Salta las paradas repetidas del final para que cada pulsación mueva algo.
 */
export function stepStop(stops: readonly number[], position: number, delta: 1 | -1): number {
  const tolerance = 2;
  if (delta === 1) {
    return stops.find((stop) => stop > position + tolerance) ?? stops.at(-1) ?? 0;
  }
  return stops.findLast((stop) => stop < position - tolerance) ?? stops[0] ?? 0;
}

/** ¿Está la pista en su inicio o en su final? (para desactivar los botones) */
export function trackEdges(position: number, distance: number, tolerance = 2) {
  return {
    atStart: position <= tolerance,
    atEnd: position >= distance - tolerance,
  };
}

/** Avance (0–1) de la pista fijada que deja a la vista la parada `stop`. */
export const progressForStop = (stop: number, distance: number) =>
  distance <= 0 ? 0 : clamp(stop / distance);

export type TrackKey = 'next' | 'previous' | 'first' | 'last' | null;

/** Qué hace cada tecla sobre la pista. */
export function trackKey(key: string): TrackKey {
  switch (key) {
    case 'ArrowRight':
      return 'next';
    case 'ArrowLeft':
      return 'previous';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    default:
      return null;
  }
}

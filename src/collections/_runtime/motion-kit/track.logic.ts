import { clamp } from './easings';

/** Píxeles por milisegundo bajo los que la inercia se da por terminada. */
export const INERTIA_MIN_SPEED = 0.02;

export interface InertiaStep {
  /** Píxeles que avanza en este cuadro. */
  distance: number;
  /** Velocidad que queda (px/ms). 0 cuando ya se detuvo. */
  velocity: number;
}

/**
 * Un cuadro de inercia: la velocidad decae de forma exponencial, igual en 60 Hz
 * que en 120 Hz.
 *
 * @param velocity px/ms al soltar.
 * @param friction Fracción de velocidad que se pierde por segundo (0..1). 0.95 se siente como iOS.
 */
export function inertiaStep(velocity: number, deltaMs: number, friction = 0.95): InertiaStep {
  const decay = Math.pow(1 - clamp(friction, 0, 0.999), deltaMs / 1000);
  const next = velocity * decay;
  const distance = ((velocity + next) / 2) * deltaMs;
  return Math.abs(next) < INERTIA_MIN_SPEED
    ? { distance, velocity: 0 }
    : { distance, velocity: next };
}

export interface DragSample {
  /** Posición del puntero en px. */
  x: number;
  /** Marca de tiempo en ms. */
  time: number;
}

/**
 * Velocidad al soltar (px/ms) a partir de las últimas muestras del arrastre.
 * Solo cuentan las de los últimos 100 ms: si el dedo se detuvo antes de soltar,
 * no hay lanzamiento.
 */
export function releaseVelocity(samples: readonly DragSample[], now: number): number {
  const recent = samples.filter((sample) => now - sample.time <= 100);
  const first = recent[0];
  const last = recent[recent.length - 1];
  if (!first || !last || last.time === first.time) return 0;
  return (last.x - first.x) / (last.time - first.time);
}

/** Distancia que debe recorrer una pista fijada: lo que sobra del ancho de la tira. */
export function trackDistance(stripWidth: number, viewportWidth: number): number {
  return Math.max(0, Math.round(stripWidth - viewportWidth));
}

/** Índice del elemento cuyo centro queda más cerca del centro de la pista. */
export function nearestItem(centers: readonly number[], position: number): number {
  let best = 0;
  let bestDistance = Infinity;
  centers.forEach((center, index) => {
    const distance = Math.abs(center - position);
    if (distance < bestDistance) {
      best = index;
      bestDistance = distance;
    }
  });
  return best;
}

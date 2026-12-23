import type { MotionLevel } from '../../_contract/motion-level';

/**
 * Curvas y duraciones de toda la biblioteca.
 *
 * Tres curvas bastan para que las colecciones se sientan de la misma casa:
 * `expo` para entradas (llega rápido y frena largo), `quint` para transiciones
 * de ida y vuelta, y `riot` para cortes secos de cortina.
 */
export const EASINGS = {
  expo: 'cubic-bezier(0.16,1,0.3,1)',
  quint: 'cubic-bezier(0.83,0,0.17,1)',
  riot: 'cubic-bezier(0.75,0,0,1)',
} as const;

export type EasingName = keyof typeof EASINGS;

/** Los mismos presets con el nombre que entiende GSAP (aproximación más cercana). */
export const GSAP_EASES: Record<EasingName, string> = {
  expo: 'expo.out',
  quint: 'quint.inOut',
  riot: 'expo.inOut',
};

/** Duración base de la casa, en segundos. */
export const BASE_DURATION = 0.6;

/** Cuánto se acorta (o no) una duración en cada nivel. */
export const LEVEL_DURATION_SCALE: Record<MotionLevel, number> = {
  cine: 1,
  suave: 0.6,
  minimo: 0.35,
};

/** Tope de un fundido en `minimo`: nunca hace esperar al invitado. */
export const MINIMO_MAX_DURATION = 0.3;

/**
 * Duración en segundos de una animación para un nivel.
 *
 * @param seconds Duración pensada para `cine` (por defecto, la base de 0.6 s).
 */
export function durationFor(level: MotionLevel, seconds: number = BASE_DURATION): number {
  const scaled = Math.max(0, seconds) * LEVEL_DURATION_SCALE[level];
  const capped = level === 'minimo' ? Math.min(scaled, MINIMO_MAX_DURATION) : scaled;
  return Math.round(capped * 1000) / 1000;
}

/** La misma duración en milisegundos enteros (para `setTimeout` y variables CSS). */
export function durationMs(level: MotionLevel, seconds: number = BASE_DURATION): number {
  return Math.round(durationFor(level, seconds) * 1000);
}

/** Convierte un `cubic-bezier(...)` en la función que interpola de 0 a 1. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, t: number) =>
    3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
  return (progress: number): number => {
    if (progress <= 0) return 0;
    if (progress >= 1) return 1;
    // Búsqueda binaria de la `t` cuya x es `progress`: suficiente y sin derivadas.
    let low = 0;
    let high = 1;
    for (let step = 0; step < 24; step += 1) {
      const mid = (low + high) / 2;
      if (curve(x1, x2, mid) < progress) low = mid;
      else high = mid;
    }
    return curve(y1, y2, (low + high) / 2);
  };
}

/** Los presets como funciones, para animar a mano (canvas, Lenis). */
export const EASE_FUNCTIONS: Record<EasingName, (progress: number) => number> = {
  expo: cubicBezier(0.16, 1, 0.3, 1),
  quint: cubicBezier(0.83, 0, 0.17, 1),
  riot: cubicBezier(0.75, 0, 0, 1),
};

export const clamp = (value: number, min = 0, max = 1): number =>
  Math.min(max, Math.max(min, value));

export const lerp = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;

/**
 * Acercamiento suave independiente de los cuadros por segundo: avanza hacia
 * `to` la misma fracción por segundo en un teléfono de 60 Hz que en uno de 120.
 */
export function damp(from: number, to: number, lambda: number, deltaMs: number): number {
  return lerp(from, to, 1 - Math.exp((-lambda * deltaMs) / 1000));
}

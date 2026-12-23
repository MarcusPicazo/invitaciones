import type { MotionLevel } from './levels';

/**
 * Curvas y duraciones de la casa. Todas las colecciones usan estas tres curvas
 * para que la plataforma se sienta de una sola mano.
 */
export type Bezier = readonly [number, number, number, number];

export const BEZIERS = {
  /** Sale rápido y aterriza lento: entradas de texto y de secciones. */
  expo: [0.16, 1, 0.3, 1],
  /** Simétrica y marcada: transiciones entre piezas. */
  quint: [0.83, 0, 0.17, 1],
  /** Arranque seco con final largo: cortinas y barridos. */
  riot: [0.75, 0, 0, 1],
} as const satisfies Record<string, Bezier>;

export type EaseName = keyof typeof BEZIERS;

export const toCss = (bezier: Bezier) => `cubic-bezier(${bezier.join(', ')})`;

/** Las curvas como texto para CSS (`transition-timing-function`). */
export const EASE: Record<EaseName, string> = {
  expo: toCss(BEZIERS.expo),
  quint: toCss(BEZIERS.quint),
  riot: toCss(BEZIERS.riot),
};

/** Duración base de la casa, en segundos. */
export const BASE_DURATION = 0.6;
/** Duración "áurea" para gestos cortos (cursor, botones). */
export const SHORT_DURATION = 0.618 * BASE_DURATION;
/** Duración de un fundido en nivel `minimo`. */
export const FADE_DURATION = 0.3;

/** Duración ajustada al nivel: `suave` acorta un 35 %; `minimo` siempre es un fundido corto. */
export function durationFor(level: MotionLevel, seconds = BASE_DURATION): number {
  if (level === 'minimo') return Math.min(seconds, FADE_DURATION);
  if (level === 'suave') return Math.round(seconds * 0.65 * 1000) / 1000;
  return seconds;
}

/**
 * Evalúa una curva de Bézier cúbica: devuelve el avance (0–1) para un tiempo (0–1).
 * Sirve para animar en un lienzo con la misma curva que usa el CSS.
 */
export function cubicBezier([x1, y1, x2, y2]: Bezier): (time: number) => number {
  const curve = (a: number, b: number, t: number) =>
    3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
  return (time) => {
    if (time <= 0) return 0;
    if (time >= 1) return 1;
    // Bisección sobre x(t): 24 pasos dan precisión de sobra para animar.
    let low = 0;
    let high = 1;
    let t = time;
    for (let step = 0; step < 24; step += 1) {
      const x = curve(x1, x2, t);
      if (Math.abs(x - time) < 1e-5) break;
      if (x < time) low = t;
      else high = t;
      t = (low + high) / 2;
    }
    return curve(y1, y2, t);
  };
}

/** Las tres curvas listas para usar en JavaScript. */
export const ease: Record<EaseName, (time: number) => number> = {
  expo: cubicBezier(BEZIERS.expo),
  quint: cubicBezier(BEZIERS.quint),
  riot: cubicBezier(BEZIERS.riot),
};

/** Nombre de la curva registrada en GSAP por `clock.ts` (`mk.expo`, `mk.quint`, `mk.riot`). */
export const gsapEase = (name: EaseName) => `mk.${name}`;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
/** Avance (0–1) de `value` dentro del tramo `[start, end]`. */
export const progressIn = (value: number, start: number, end: number) =>
  end === start ? (value >= end ? 1 : 0) : clamp((value - start) / (end - start));

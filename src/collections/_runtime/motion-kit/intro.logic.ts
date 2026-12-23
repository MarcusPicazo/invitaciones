import { clamp, durationFor } from './easings';
import { allows, type MotionLevel } from './levels';

/** Fases del ritual de entrada. */
export type IntroPhase = 'gate' | 'opening' | 'done';

export type IntroAction = 'enter' | 'finish' | 'skip' | 'replay';

/** La apertura dura entre 3 y 6 segundos (en `cine`). */
export const OPENING_MIN = 3;
export const OPENING_MAX = 6;
export const OPENING_DEFAULT = 4.2;

/** Un toque en cualquier parte salta la apertura, pero no en sus primeros instantes. */
export const TAP_SKIP_GUARD_MS = 450;

/**
 * Segundos que dura la apertura según el nivel: `cine` respeta lo pedido (entre
 * 3 y 6 s), `suave` lo acorta y `minimo` no tiene apertura.
 */
export function openingSeconds(level: MotionLevel, requested = OPENING_DEFAULT): number {
  if (!allows.movement(level)) return 0;
  const wanted = Number.isFinite(requested) ? requested : OPENING_DEFAULT;
  return durationFor(level, clamp(wanted, OPENING_MIN, OPENING_MAX));
}

/** Fase siguiente. En `minimo` nunca se pasa por `opening`. */
export function nextPhase(phase: IntroPhase, action: IntroAction, level: MotionLevel): IntroPhase {
  const hasOpening = allows.movement(level);
  switch (action) {
    case 'enter':
      if (phase !== 'gate') return phase;
      return hasOpening ? 'opening' : 'done';
    case 'replay':
      if (phase !== 'done') return phase;
      return hasOpening ? 'opening' : 'done';
    case 'finish':
    case 'skip':
      return phase === 'opening' ? 'done' : phase;
  }
}

/** Avance (0–1) de la apertura a partir del tiempo transcurrido. */
export function openingProgress(elapsedMs: number, seconds: number): number {
  if (seconds <= 0) return 1;
  return clamp(elapsedMs / (seconds * 1000));
}

/** `true` si un toque en la pantalla ya puede saltar la apertura. */
export const canTapSkip = (elapsedMs: number) => elapsedMs >= TAP_SKIP_GUARD_MS;

/** Siguiente control al tabular dentro de la superposición (el foco no se escapa). */
export function trapIndex(current: number, count: number, backwards: boolean): number {
  if (count <= 0) return -1;
  if (current < 0) return backwards ? count - 1 : 0;
  return (current + (backwards ? -1 : 1) + count) % count;
}

import type { MotionLevel } from '../../_contract/motion-level';

import { clamp } from './easings';

export type ConfirmRitual = 'hold' | 'stamp' | 'ticket' | 'star';

/** Milisegundos que hay que mantener presionado. En `minimo` es 0: basta un toque. */
export function holdDuration(level: MotionLevel, holdMs: number): number {
  return level === 'minimo' ? 0 : Math.max(0, Math.round(holdMs));
}

/** Avance (0..1) de "mantener presionado" después de `elapsedMs`. */
export function holdProgress(elapsedMs: number, holdMs: number): number {
  if (holdMs <= 0) return 1;
  return clamp(elapsedMs / holdMs);
}

export interface HoldTimer {
  /** El dedo bajó. */
  press: (now: number) => void;
  /** El dedo se levantó o salió. Devuelve `true` si ya había completado. */
  release: (now: number) => boolean;
  /** Avance actual de 0 a 1. */
  progress: (now: number) => number;
  /** `true` si se está presionando. */
  isPressed: () => boolean;
}

/**
 * Temporizador de "mantener presionado", sin relojes del navegador: recibe la
 * hora en cada llamada, así que se prueba sin esperar.
 */
export function createHoldTimer(holdMs: number): HoldTimer {
  let pressedAt: number | undefined;
  const progress = (now: number) =>
    pressedAt === undefined ? 0 : holdProgress(now - pressedAt, holdMs);
  return {
    press(now) {
      pressedAt ??= now;
    },
    release(now) {
      const done = progress(now) >= 1;
      pressedAt = undefined;
      return done;
    },
    progress,
    isPressed: () => pressedAt !== undefined,
  };
}

/** Fracción del boleto que hay que arrastrar para rasgarlo. */
export const TEAR_THRESHOLD = 0.45;

/** Avance del rasgado (0..1) según lo que se arrastró el talón. */
export function tearProgress(dragPx: number, widthPx: number): number {
  if (widthPx <= 0) return 0;
  return clamp(Math.abs(dragPx) / (widthPx * TEAR_THRESHOLD));
}

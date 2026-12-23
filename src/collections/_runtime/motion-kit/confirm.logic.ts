import { clamp } from './easings';
import type { CueName } from './cues.logic';

/**
 * Lógica de `Confirm`, sin DOM: avance del gesto de mantener presionado, umbral
 * del boleto que se rasga y qué cue acompaña a cada ritual.
 */

export const CONFIRM_VARIANTS = ['hold', 'stamp', 'tear', 'star'] as const;

export type ConfirmVariant = (typeof CONFIRM_VARIANTS)[number];

/** Milisegundos que hay que mantener presionado. */
export const HOLD_MS = 1400;
/** Al soltar antes de tiempo, el avance se regresa así de rápido (veces la velocidad de ida). */
export const HOLD_REWIND = 2.6;

/**
 * Avance (0–1) del gesto de mantener presionado después de `deltaMs`:
 * sube mientras `holding`, y se regresa más rápido al soltar.
 */
export function advanceHold(
  progress: number,
  deltaMs: number,
  holding: boolean,
  durationMs = HOLD_MS,
): number {
  const step = Math.max(0, deltaMs) / Math.max(1, durationMs);
  return clamp(holding ? progress + step : progress - step * HOLD_REWIND);
}

export const holdComplete = (progress: number) => progress >= 1;

/** Parte del boleto que ocupa el talón. */
export const TEAR_STUB = 0.3;
/** Avance a partir del cual soltar termina de rasgar el boleto. */
export const TEAR_THRESHOLD = 0.5;

/**
 * Avance (0–1) del rasgado según lo que el dedo arrastró el talón: cuenta
 * tirar hacia afuera (derecha) y, la mitad, tirar hacia arriba o abajo.
 */
export function tearProgress(dx: number, dy: number, ticketWidth: number): number {
  if (!(ticketWidth > 0)) return 0;
  return clamp((Math.max(0, dx) + Math.abs(dy) * 0.5) / (ticketWidth * TEAR_STUB));
}

/** Al soltar: `tear` si ya pasó el umbral, `back` si el talón vuelve a su lugar. */
export function tearOutcome(progress: number, threshold = TEAR_THRESHOLD): 'tear' | 'back' {
  return progress >= threshold ? 'tear' : 'back';
}

/** Cue de cada ritual: al empezar el gesto (si aplica) y al confirmar, con su demora en ms. */
export const CONFIRM_CUES: Record<
  ConfirmVariant,
  { start?: CueName; done: CueName; doneDelayMs: number }
> = {
  hold: { start: 'whoosh', done: 'chime', doneDelayMs: 0 },
  // El golpe suena cuando el sello toca el papel, no al tocar el botón.
  stamp: { done: 'stamp', doneDelayMs: 230 },
  tear: { done: 'pop', doneDelayMs: 0 },
  star: { done: 'chime', doneDelayMs: 80 },
};

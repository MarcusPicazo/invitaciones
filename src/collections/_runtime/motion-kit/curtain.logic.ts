import type { MotionLevel } from '../../_contract/motion-level';

import { durationMs } from './easings';

export type CurtainVariant = 'bands' | 'iris' | 'diagonal' | 'shape';

export interface CurtainTimings {
  /** Milisegundos que tarda en cubrir la pantalla (incluye el escalonado de bandas). */
  cover: number;
  /** Milisegundos que tarda en descubrirla. */
  reveal: number;
  /** Retraso entre una banda y la siguiente. */
  stagger: number;
  /** Lo que dura el movimiento de una sola banda o del iris. */
  step: number;
}

/**
 * Tiempos de una cortina para un nivel. En `minimo` es un fundido corto, sin
 * escalonado.
 */
export function curtainTimings(
  level: MotionLevel,
  variant: CurtainVariant,
  bands = 5,
): CurtainTimings {
  if (level === 'minimo') {
    const fade = durationMs('minimo', 0.6);
    return { cover: fade, reveal: fade, stagger: 0, step: fade };
  }
  const step = durationMs(level, variant === 'bands' ? 0.7 : 0.9);
  const stagger = variant === 'bands' ? durationMs(level, 0.07) : 0;
  const total = step + stagger * Math.max(0, bands - 1);
  return { cover: total, reveal: total, stagger, step };
}

/**
 * Radio (en px) que necesita un círculo con centro en `origin` (0..1) para
 * cubrir un rectángulo: la distancia a la esquina más lejana.
 */
export function irisRadius(
  origin: { x: number; y: number },
  width: number,
  height: number,
): number {
  const x = origin.x * width;
  const y = origin.y * height;
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
}

/** Retraso de la banda `index` de `count`, entrando desde el inicio o desde el final. */
export function bandDelay(index: number, count: number, stagger: number, reverse = false): number {
  const position = reverse ? count - 1 - index : index;
  return Math.max(0, position) * stagger;
}

/** `clip-path` de un barrido diagonal en el avance `progress` (0 = nada, 1 = todo). */
export function diagonalClip(progress: number, slant = 30): string {
  const reach = -slant + (100 + slant * 2) * Math.min(1, Math.max(0, progress));
  const round = (value: number) => Math.round(value * 100) / 100;
  return `polygon(0% 0%, ${round(reach)}% 0%, ${round(reach - slant)}% 100%, 0% 100%)`;
}

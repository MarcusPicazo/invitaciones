import { clamp } from './easings';

/** Resultado de avanzar o retroceder en las tarjetas. */
export interface StoryStep {
  index: number;
  /** `true` si se pidió avanzar estando en la última tarjeta (sin `loop`). */
  ended: boolean;
}

/** Tarjeta a la que se llega desde `index` moviéndose `delta` (1 o −1). */
export function stepStory(index: number, delta: 1 | -1, count: number, loop = false): StoryStep {
  if (count <= 0) return { index: 0, ended: false };
  const next = index + delta;
  if (next >= count) return loop ? { index: 0, ended: false } : { index: count - 1, ended: true };
  if (next < 0) return { index: loop ? count - 1 : 0, ended: false };
  return { index: next, ended: false };
}

/** Índice válido para `count` tarjetas. */
export const clampStory = (index: number, count: number) =>
  count <= 0 ? 0 : Math.round(clamp(index, 0, count - 1));

export type BarState = 'past' | 'current' | 'future';

/** Estado de cada segmento de la barra de progreso. */
export const barState = (bar: number, current: number): BarState =>
  bar < current ? 'past' : bar === current ? 'current' : 'future';

/** Avance (0–1) de la tarjeta actual según el tiempo que lleva en pantalla. */
export const storyProgress = (elapsedMs: number, totalMs: number) =>
  totalMs <= 0 ? 0 : clamp(elapsedMs / totalMs);

/** Mantener presionado más de esto pausa en vez de cambiar de tarjeta. */
export const HOLD_MS = 220;

/** `true` si una pulsación de `pressedMs` fue "mantener presionado" y no un toque. */
export const isHold = (pressedMs: number) => pressedMs >= HOLD_MS;

/** Mitad de la tarjeta que se tocó: izquierda retrocede, derecha avanza. */
export function tapSide(clientX: number, left: number, width: number): 'previous' | 'next' {
  return width > 0 && clientX - left < width / 2 ? 'previous' : 'next';
}

export type StoryKey = 'next' | 'previous' | 'toggle' | 'first' | 'last' | null;

/** Qué hace cada tecla sobre las tarjetas. */
export function storyKey(key: string): StoryKey {
  switch (key) {
    case 'ArrowRight':
      return 'next';
    case 'ArrowLeft':
      return 'previous';
    case ' ':
    case 'Spacebar':
      return 'toggle';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    default:
      return null;
  }
}

/** El avance automático solo existe con tiempo definido y fuera del nivel `minimo`. */
export const autoAdvances = (autoAdvanceMs: number | undefined, movementAllowed: boolean) =>
  movementAllowed && typeof autoAdvanceMs === 'number' && autoAdvanceMs > 0;

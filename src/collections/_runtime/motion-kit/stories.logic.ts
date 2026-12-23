import { clamp } from './easings';

export type StoryAction = 'next' | 'previous' | 'first' | 'last';

/** Índice válido más cercano. Con 0 tarjetas devuelve 0. */
export function clampIndex(index: number, count: number): number {
  return count <= 0 ? 0 : clamp(Math.round(index), 0, count - 1);
}

/** Índice que resulta de una acción. En los extremos no da la vuelta. */
export function applyAction(index: number, count: number, action: StoryAction): number {
  switch (action) {
    case 'next':
      return clampIndex(index + 1, count);
    case 'previous':
      return clampIndex(index - 1, count);
    case 'first':
      return 0;
    case 'last':
      return clampIndex(count - 1, count);
  }
}

/**
 * Qué hace un toque según dónde cae: el tercio izquierdo regresa, el resto
 * avanza (igual que las historias de cualquier red social).
 */
export function tapAction(x: number, width: number): StoryAction {
  return width > 0 && x < width / 3 ? 'previous' : 'next';
}

/** Acción de una tecla, o `null` si la tecla no es de navegación. */
export function keyAction(key: string): StoryAction | null {
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
    case 'PageDown':
    case ' ':
      return 'next';
    case 'ArrowLeft':
    case 'ArrowUp':
    case 'PageUp':
      return 'previous';
    case 'Home':
      return 'first';
    case 'End':
      return 'last';
    default:
      return null;
  }
}

/** Tarjeta que está a la vista según el scroll horizontal del carrusel. */
export function indexFromScroll(scrollLeft: number, cardWidth: number, count: number): number {
  if (cardWidth <= 0) return 0;
  return clampIndex(Math.abs(scrollLeft) / cardWidth, count);
}

export type SegmentState = 'done' | 'active' | 'ahead';

/** Estado de cada tramo de la barra de progreso. */
export function segmentState(segment: number, active: number): SegmentState {
  if (segment < active) return 'done';
  return segment === active ? 'active' : 'ahead';
}

/**
 * Avance total de la historia de 0 a 1.
 *
 * @param elapsed Fracción (0..1) ya vista de la tarjeta en curso.
 */
export function storyProgress(index: number, count: number, elapsed = 1): number {
  if (count <= 0) return 0;
  return clamp((clampIndex(index, count) + clamp(elapsed)) / count);
}

/** Milisegundos que le quedan a la tarjeta en curso después de una pausa. */
export function remainingMs(durationMs: number, elapsedMs: number): number {
  return Math.max(0, Math.round(durationMs - elapsedMs));
}

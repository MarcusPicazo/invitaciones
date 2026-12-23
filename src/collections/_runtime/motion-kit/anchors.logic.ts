import { clamp } from './easings';

/**
 * Posiciones de scroll de las anclas, listas para usar: dentro del recorrido de
 * la página (`limit`), ordenadas y sin repetidos.
 */
export function anchorPositions(tops: readonly number[], limit: number, offset = 0): number[] {
  const max = Math.max(0, limit);
  const positions = tops
    .filter((top) => Number.isFinite(top))
    .map((top) => Math.round(clamp(top - offset, 0, max)));
  return Array.from(new Set(positions)).sort((a, b) => a - b);
}

export type ScrollDirection = -1 | 0 | 1;

/** Cuánto "pesa" de más un ancla que queda en contra del sentido en que venía el scroll. */
const AGAINST_PENALTY = 2.2;

/**
 * Ancla en la que aterriza la página al soltar el scroll, o `null` si ninguna
 * queda a menos de `maxDistance` o si ya está sobre una.
 *
 * Con `direction`, gana el ancla hacia la que iba el invitado salvo que la de
 * atrás esté mucho más cerca: la página no lo regresa por avanzar un poco.
 */
export function landingAnchor(
  positions: readonly number[],
  scroll: number,
  maxDistance: number,
  direction: ScrollDirection = 0,
  tolerance = 2,
): number | null {
  let best: number | null = null;
  let bestCost = Number.POSITIVE_INFINITY;
  for (const position of positions) {
    const distance = Math.abs(position - scroll);
    if (distance <= tolerance) return null;
    if (distance > maxDistance) continue;
    const against = direction !== 0 && Math.sign(position - scroll) !== direction;
    const cost = distance * (against ? AGAINST_PENALTY : 1);
    if (cost < bestCost) {
      best = position;
      bestCost = cost;
    }
  }
  return best;
}

/** Segundos del aterrizaje: largo y proporcional a la distancia, entre 0.7 y 1.6 s. */
export function landingSeconds(distance: number, viewportHeight: number): number {
  const screens = viewportHeight > 0 ? Math.abs(distance) / viewportHeight : 0;
  return Math.round(clamp(0.7 + screens * 1.8, 0.7, 1.6) * 100) / 100;
}

/** Curva del aterrizaje: arranca y frena suave (cúbica de entrada y salida). */
export const landingEase = (time: number) => {
  const t = clamp(time);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};

/** Siguiente parada del modo cine: la primera ancla por delante, o el final de la página. */
export function nextStop(
  positions: readonly number[],
  scroll: number,
  limit: number,
  tolerance = 4,
): number | null {
  const next = positions.find((position) => position > scroll + tolerance);
  if (next !== undefined) return next;
  return scroll < limit - tolerance ? limit : null;
}

/** Segundos de un tramo del modo cine a `speed` px/s, entre 1.2 y 16 s. */
export function cruiseSeconds(distance: number, speed: number): number {
  const pace = Math.max(20, speed);
  return Math.round(clamp(Math.abs(distance) / pace, 1.2, 16) * 100) / 100;
}

/** Curva del modo cine: casi constante, con arranque y frenado suaves (seno). */
export const cruiseEase = (time: number) => 0.5 - Math.cos(clamp(time) * Math.PI) / 2;

/** Teclas que no cuentan como "el invitado tomó el control" (modificadoras solas). */
export const isPassiveKey = (key: string) =>
  key === 'Shift' || key === 'Control' || key === 'Alt' || key === 'Meta' || key === 'CapsLock';

/**
 * `true` si al detener el modo cine con este gesto hay que cortar a mano el
 * tramo en curso. La rueda ya la sigue Lenis; un toque, un clic o una tecla no
 * mueven nada por sí solos, y sin el corte la página seguiría hasta la parada.
 */
export const cutsCruise = (eventType: string | undefined) => eventType !== 'wheel';

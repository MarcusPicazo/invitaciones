/**
 * Stickers de Neón Dulce: geometría pura, sin DOM.
 *
 * Los stickers viven dentro de un tablero. Se arrastran (con inercia), se
 * lanzan con un toque y se mueven con las flechas; aquí está lo que decide
 * hasta dónde pueden llegar y cuándo la lámina secreta queda al descubierto.
 */

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Delta {
  dx: number;
  dy: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Recorta un desplazamiento para que `box` no se salga de `bounds`. */
export function clampDelta(box: Box, bounds: Box, dx: number, dy: number): Delta {
  const minX = bounds.left - box.left;
  const maxX = bounds.left + bounds.width - (box.left + box.width);
  const minY = bounds.top - box.top;
  const maxY = bounds.top + bounds.height - (box.top + box.height);
  return {
    dx: clamp(dx, Math.min(minX, maxX), Math.max(minX, maxX)),
    dy: clamp(dy, Math.min(minY, maxY), Math.max(minY, maxY)),
  };
}

/** Qué parte de `target` (0–1) queda tapada por `cover`. */
export function overlap(cover: Box, target: Box): number {
  const width =
    Math.min(cover.left + cover.width, target.left + target.width) -
    Math.max(cover.left, target.left);
  const height =
    Math.min(cover.top + cover.height, target.top + target.height) -
    Math.max(cover.top, target.top);
  if (width <= 0 || height <= 0) return 0;
  const area = target.width * target.height;
  return area > 0 ? (width * height) / area : 0;
}

/** `true` cuando ningún sticker tapa la lámina secreta más de lo tolerado. */
export function uncovered(secret: Box, stickers: readonly Box[], tolerance = 0.12): boolean {
  return stickers.every((sticker) => overlap(sticker, secret) <= tolerance);
}

/**
 * A dónde cae un sticker lanzado con un toque: un punto del tablero elegido con
 * dos números al azar (0–1). Si cae muy cerca de donde estaba, va al lado contrario.
 */
export function tossDelta(box: Box, bounds: Box, randomX: number, randomY: number): Delta {
  const roomX = Math.max(0, bounds.width - box.width);
  const roomY = Math.max(0, bounds.height - box.height);
  const target = (x: number, y: number): Delta => ({
    dx: bounds.left + x * roomX - box.left,
    dy: bounds.top + y * roomY - box.top,
  });
  const first = target(randomX, randomY);
  const near = Math.hypot(first.dx, first.dy) < Math.min(bounds.width, bounds.height) * 0.3;
  return near ? target((randomX + 0.5) % 1, (randomY + 0.5) % 1) : first;
}

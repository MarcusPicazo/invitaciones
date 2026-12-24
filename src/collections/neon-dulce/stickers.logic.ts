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
 * dos números al azar (0–1). Se prueban varios puntos y gana el primero que cae
 * lejos de donde estaba y sin tapar `avoid` (la lámina secreta): así, lanzar
 * stickers siempre termina por descubrirla. Si ninguno sirve, el que menos tape.
 */
export function tossDelta(
  box: Box,
  bounds: Box,
  randomX: number,
  randomY: number,
  avoid?: Box,
  tolerance = 0.12,
): Delta {
  const roomX = Math.max(0, bounds.width - box.width);
  const roomY = Math.max(0, bounds.height - box.height);
  const reach = Math.min(bounds.width, bounds.height) * 0.3;
  let best: Delta = { dx: 0, dy: 0 };
  let bestScore = Number.POSITIVE_INFINITY;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    const x = (randomX + attempt * 0.381966) % 1;
    const y = (randomY + attempt * 0.618034) % 1;
    const delta = {
      dx: bounds.left + x * roomX - box.left,
      dy: bounds.top + y * roomY - box.top,
    };
    // Campo por campo: `box` puede ser un `DOMRect`, que no se copia con `...`.
    const landed = {
      left: box.left + delta.dx,
      top: box.top + delta.dy,
      width: box.width,
      height: box.height,
    };
    const covers = avoid ? overlap(landed, avoid) : 0;
    const near = Math.hypot(delta.dx, delta.dy) < reach;
    if (covers <= tolerance && !near) return delta;
    const score = covers + (near ? 1 : 0);
    if (score < bestScore) {
      best = delta;
      bestScore = score;
    }
  }
  return best;
}

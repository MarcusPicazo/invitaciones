/**
 * Muro de fotos de Neón Dulce: geometría pura, sin DOM.
 *
 * El muro es un plano que se repite sin fin (un toro): hay un número fijo de
 * mosaicos (nunca más de 60) y, al arrastrar, los que salen por un lado vuelven
 * a entrar por el otro. Uno de ellos es la lámina secreta y queda lo más lejos
 * posible del punto de partida.
 */

export interface Size {
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface GridLayout {
  cols: number;
  rows: number;
  /** Lado de un mosaico (con su separación), en píxeles del plano. */
  cell: number;
  zoomMin: number;
  zoomMax: number;
}

export const TILE_LIMIT = 60;
const ZOOM_MAX = 1.8;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Resto siempre positivo: `wrap(-1, 5) === 4`. */
export const wrap = (value: number, period: number) => ((value % period) + period) % period;

/**
 * Cuántos mosaicos hacen falta para que el plano tape la ventana incluso con el
 * zoom más lejano, sin pasar de `limit`. Si no caben, primero se limita el
 * alejamiento y, en pantallas enormes, crecen los mosaicos.
 */
export function gridLayout(view: Size, limit = TILE_LIMIT): GridLayout {
  let cell = clamp(Math.round(view.width / 2.6), 120, 220);
  let zoomMin = 0.6;
  const count = (side: number) => Math.ceil(side / (cell * zoomMin)) + 1;
  while (count(view.width) * count(view.height) > limit) {
    if (zoomMin < 1) zoomMin = Math.min(1, Math.round((zoomMin + 0.05) * 100) / 100);
    else cell += 20;
  }
  return {
    cols: Math.max(2, count(view.width)),
    rows: Math.max(2, count(view.height)),
    cell,
    zoomMin,
    zoomMax: ZOOM_MAX,
  };
}

export const tileCount = (layout: GridLayout) => layout.cols * layout.rows;

export const clampZoom = (zoom: number, layout: GridLayout) =>
  clamp(zoom, layout.zoomMin, layout.zoomMax);

/**
 * Centro del mosaico `index` en el plano (el centro de la ventana es 0,0) con
 * el paneo aplicado. El plano se repite cada `cols × cell` y `rows × cell`.
 */
export function tilePosition(index: number, pan: Point, layout: GridLayout): Point {
  const width = layout.cols * layout.cell;
  const height = layout.rows * layout.cell;
  const col = index % layout.cols;
  const row = Math.floor(index / layout.cols);
  return {
    x: wrap(col * layout.cell + pan.x + width / 2, width) - width / 2,
    y: wrap(row * layout.cell + pan.y + height / 2, height) - height / 2,
  };
}

/** La lámina secreta: el mosaico más lejano del punto de partida. */
export function secretIndex(layout: GridLayout): number {
  return Math.floor(layout.rows / 2) * layout.cols + Math.floor(layout.cols / 2);
}

/** `true` si algo del mosaico se ve en la ventana con ese zoom. */
export function tileVisible(center: Point, zoom: number, view: Size, layout: GridLayout): boolean {
  const half = layout.cell / 2;
  return (
    Math.abs(center.x) - half < view.width / 2 / zoom &&
    Math.abs(center.y) - half < view.height / 2 / zoom
  );
}

/**
 * Paneo que deja el mosaico `index` en el centro, por el camino más corto desde
 * el paneo actual (el plano se repite, así que hay muchos paneos equivalentes).
 */
export function panTo(index: number, from: Point, layout: GridLayout): Point {
  const nearest = (target: number, current: number, period: number) =>
    target + Math.round((current - target) / period) * period;
  return {
    x: nearest(-(index % layout.cols) * layout.cell, from.x, layout.cols * layout.cell),
    y: nearest(-Math.floor(index / layout.cols) * layout.cell, from.y, layout.rows * layout.cell),
  };
}

/** Qué foto toca en el mosaico `index`: se reparten sin repetir vecinos. */
export function tileContent(index: number, layout: GridLayout, available: number): number {
  if (available <= 0) return 0;
  const col = index % layout.cols;
  const row = Math.floor(index / layout.cols);
  return wrap(col * 5 + row * 3, available);
}

/**
 * Qué lámina de muestra toca en el mosaico `index`. Hay muchas más variantes de
 * lámina que fotos, así que el muro de muestra casi no se repite.
 */
export function tilePlate(index: number, layout: GridLayout): number {
  return (index % layout.cols) * 3 + Math.floor(index / layout.cols) * 5;
}

import { describe, expect, it } from 'vitest';

import {
  clampZoom,
  gridLayout,
  panTo,
  secretIndex,
  TILE_LIMIT,
  tileContent,
  tileCount,
  tilePlate,
  tilePosition,
  tileVisible,
  wrap,
} from './grid.logic';

const VIEWS = [
  { width: 358, height: 597 },
  { width: 390, height: 844 },
  { width: 1100, height: 458 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
];

describe('Neón Dulce · muro de fotos', () => {
  it('nunca pasa de 60 mosaicos y siempre tapa la ventana', () => {
    for (const view of VIEWS) {
      const layout = gridLayout(view);
      expect(tileCount(layout)).toBeLessThanOrEqual(TILE_LIMIT);
      // Con el zoom más lejano, el plano es más grande que lo que se ve.
      expect(layout.cols * layout.cell).toBeGreaterThanOrEqual(
        view.width / layout.zoomMin + layout.cell - 1e-6,
      );
      expect(layout.rows * layout.cell).toBeGreaterThanOrEqual(
        view.height / layout.zoomMin + layout.cell - 1e-6,
      );
      expect(layout.zoomMin).toBeLessThanOrEqual(1);
    }
  });

  it('da la vuelta: lo que sale por un lado entra por el otro', () => {
    expect(wrap(-1, 5)).toBe(4);
    expect(wrap(12, 5)).toBe(2);
    const layout = gridLayout({ width: 390, height: 600 });
    const width = layout.cols * layout.cell;
    const start = tilePosition(0, { x: 0, y: 0 }, layout);
    expect(start).toEqual({ x: 0, y: 0 });
    const moved = tilePosition(0, { x: width, y: 0 }, layout);
    expect(moved.x).toBeCloseTo(start.x);
    // Ningún mosaico se sale del plano.
    for (let index = 0; index < tileCount(layout); index += 1) {
      const { x } = tilePosition(index, { x: 137, y: -412 }, layout);
      expect(Math.abs(x)).toBeLessThanOrEqual(width / 2);
    }
  });

  it('esconde la lámina secreta fuera de la vista al empezar', () => {
    for (const view of VIEWS) {
      const layout = gridLayout(view);
      const secret = tilePosition(secretIndex(layout), { x: 0, y: 0 }, layout);
      expect(tileVisible(secret, 1, view, layout)).toBe(false);
      // Y el mosaico de partida sí se ve.
      expect(tileVisible(tilePosition(0, { x: 0, y: 0 }, layout), 1, view, layout)).toBe(true);
    }
  });

  it('la pista lleva a la lámina secreta por el camino más corto', () => {
    const view = { width: 390, height: 600 };
    const layout = gridLayout(view);
    const index = secretIndex(layout);
    const from = { x: 30, y: -40 };
    const pan = panTo(index, from, layout);
    const centered = tilePosition(index, pan, layout);
    expect(centered.x).toBeCloseTo(0);
    expect(centered.y).toBeCloseTo(0);
    expect(Math.abs(pan.x - from.x)).toBeLessThanOrEqual((layout.cols * layout.cell) / 2);
    expect(Math.abs(pan.y - from.y)).toBeLessThanOrEqual((layout.rows * layout.cell) / 2);
  });

  it('limita el zoom y reparte las láminas sin repetir vecinas', () => {
    const layout = gridLayout({ width: 390, height: 600 });
    expect(clampZoom(0.1, layout)).toBe(layout.zoomMin);
    expect(clampZoom(9, layout)).toBe(layout.zoomMax);
    expect(tileContent(0, layout, 0)).toBe(0);
    for (let index = 0; index < tileCount(layout) - 1; index += 1) {
      const sameRow = Math.floor(index / layout.cols) === Math.floor((index + 1) / layout.cols);
      if (sameRow) {
        expect(tileContent(index, layout, 12)).not.toBe(tileContent(index + 1, layout, 12));
      }
      expect(tileContent(index, layout, 12)).toBeLessThan(12);
      // Las láminas de muestra vecinas (al lado y abajo) llevan dibujos distintos.
      if (sameRow) {
        expect(tilePlate(index, layout) % 8).not.toBe(tilePlate(index + 1, layout) % 8);
      }
      if (index + layout.cols < tileCount(layout)) {
        expect(tilePlate(index, layout) % 8).not.toBe(tilePlate(index + layout.cols, layout) % 8);
      }
    }
  });
});

import { describe, expect, it } from 'vitest';

import { clampDelta, overlap, tossDelta, uncovered } from './stickers.logic';

const board = { left: 10, top: 20, width: 300, height: 400 };
const sticker = { left: 40, top: 60, width: 80, height: 80 };

describe('Neón Dulce · stickers', () => {
  it('ningún sticker se sale del tablero', () => {
    expect(clampDelta(sticker, board, 5, -5)).toEqual({ dx: 5, dy: -5 });
    expect(clampDelta(sticker, board, -500, -500)).toEqual({ dx: -30, dy: -40 });
    expect(clampDelta(sticker, board, 500, 500)).toEqual({ dx: 190, dy: 280 });
  });

  it('mide cuánto tapa un sticker a la lámina secreta', () => {
    const secret = { left: 100, top: 100, width: 100, height: 100 };
    expect(overlap({ left: 0, top: 0, width: 50, height: 50 }, secret)).toBe(0);
    expect(overlap(secret, secret)).toBe(1);
    expect(overlap({ left: 150, top: 100, width: 100, height: 100 }, secret)).toBeCloseTo(0.5);
    expect(overlap(secret, { ...secret, width: 0 })).toBe(0);
  });

  it('la lámina secreta se descubre cuando ya nada la tapa', () => {
    const secret = { left: 100, top: 100, width: 100, height: 100 };
    const onTop = { left: 110, top: 110, width: 80, height: 80 };
    const away = { left: 0, top: 0, width: 80, height: 80 };
    const grazing = { left: 195, top: 100, width: 80, height: 80 };
    expect(uncovered(secret, [onTop, away])).toBe(false);
    expect(uncovered(secret, [away, grazing])).toBe(true);
    expect(uncovered(secret, [])).toBe(true);
  });

  it('un sticker lanzado cae dentro del tablero y lejos de donde estaba', () => {
    for (const [x, y] of [
      [0, 0],
      [0.1, 0.12],
      [0.5, 0.5],
      [0.99, 0.99],
      [0.13, 0.9],
    ] as const) {
      const { dx, dy } = tossDelta(sticker, board, x, y);
      expect(clampDelta(sticker, board, dx, dy)).toEqual({ dx, dy });
      expect(Math.hypot(dx, dy)).toBeGreaterThan(40);
    }
  });
});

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

  it('un sticker lanzado no vuelve a tapar la lámina secreta', () => {
    // Tablero de celular: la lámina va al centro y los stickers caben a los lados.
    const phone = { left: 0, top: 0, width: 358, height: 448 };
    const secret = { left: 118, top: 148, width: 122, height: 152 };
    // Como un `DOMRect`: sus medidas viven en el prototipo, no en el objeto.
    const big = Object.create({ left: 123, top: 168, width: 112, height: 112 }) as {
      left: number;
      top: number;
      width: number;
      height: number;
    };
    for (let step = 0; step < 50; step += 1) {
      const { dx, dy } = tossDelta(big, phone, (step * 0.137) % 1, (step * 0.291) % 1, secret);
      const landed = { left: big.left + dx, top: big.top + dy, width: 112, height: 112 };
      expect(Math.hypot(dx, dy)).toBeGreaterThan(40);
      expect(overlap(landed, secret)).toBeLessThanOrEqual(0.12);
      expect(clampDelta(big, phone, dx, dy)).toEqual({ dx, dy });
    }
  });
});

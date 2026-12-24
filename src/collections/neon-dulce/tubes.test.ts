import { describe, expect, it } from 'vitest';

import { FLICKER_SPAN, LIGHT_UNTIL, restReveal, tubeGlow, tubeStart } from './tubes';

describe('Neón Dulce · encendido del letrero', () => {
  it('empieza apagado y termina encendido', () => {
    for (const count of [1, 4, 6, 30]) {
      for (let index = 0; index < count; index += 1) {
        expect(tubeGlow(0, index, count)).toBe(0);
        expect(tubeGlow(0.95, index, count)).toBe(1);
        expect(tubeGlow(1, index, count)).toBe(1);
      }
    }
  });

  it('enciende los tubos en orden, uno tras otro', () => {
    const count = 6;
    for (let index = 1; index < count; index += 1) {
      expect(tubeStart(index, count)).toBeGreaterThan(tubeStart(index - 1, count));
    }
    // Justo antes de su turno, el último sigue apagado y el primero ya prendió.
    const justBefore = tubeStart(count - 1, count) - 0.001;
    expect(tubeGlow(justBefore, count - 1, count)).toBe(0);
    expect(tubeGlow(justBefore, 0, count)).toBe(1);
    // Todos terminan de parpadear antes de que acabe el tramo de encendido.
    expect(tubeStart(count - 1, count) + FLICKER_SPAN).toBeLessThanOrEqual(LIGHT_UNTIL + 1e-9);
  });

  it('cada tubo parpadea: prende, cae y vuelve', () => {
    for (let index = 0; index < 3; index += 1) {
      const start = tubeStart(index, 8);
      const samples = Array.from({ length: 40 }, (_, step) =>
        tubeGlow(start + (step / 40) * FLICKER_SPAN, index, 8),
      );
      const peak = samples.findIndex((value) => value >= 0.6);
      expect(peak).toBeGreaterThanOrEqual(0);
      expect(samples.slice(peak).some((value) => value < 0.5)).toBe(true);
      expect(Math.min(...samples)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...samples)).toBeLessThanOrEqual(1);
    }
  });

  it('da un tirón de luz al final y nunca se sale de 0 a 1', () => {
    expect(tubeGlow(0.8, 0, 5)).toBeLessThan(1);
    expect(tubeGlow(0.85, 0, 5)).toBe(1);
    expect(tubeGlow(-3, 2, 5)).toBe(0);
    expect(tubeGlow(7, 2, 5)).toBe(1);
  });

  it('lo demás del letrero entra cuando el nombre ya está encendido', () => {
    expect(restReveal(0.5)).toBe(0);
    expect(restReveal(0.82)).toBe(0);
    expect(restReveal(0.9)).toBeGreaterThan(0);
    expect(restReveal(1)).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';

import {
  activeChapter,
  fillMissing,
  markOffset,
  railFill,
  railVisible,
  steppedFill,
} from './rail.logic';

const metrics = { tops: [1000, 2000, 2500], end: 4500 };

describe('rail · capítulo activo', () => {
  it('es el último capítulo que ya empezó', () => {
    expect(activeChapter(metrics.tops, 500)).toBe(-1);
    expect(activeChapter(metrics.tops, 1000)).toBe(0);
    expect(activeChapter(metrics.tops, 2499)).toBe(1);
    expect(activeChapter(metrics.tops, 9000)).toBe(2);
    expect(activeChapter([], 100)).toBe(-1);
  });
});

describe('rail · llenado', () => {
  it('las marcas van repartidas por igual', () => {
    expect(markOffset(0, 3)).toBe(0);
    expect(markOffset(2, 3)).toBeCloseTo(2 / 3);
    expect(markOffset(0, 0)).toBe(0);
  });

  it('toca cada marca justo cuando empieza su capítulo', () => {
    expect(railFill(metrics, 0)).toBe(0);
    expect(railFill(metrics, 1000)).toBe(0);
    expect(railFill(metrics, 2000)).toBeCloseTo(1 / 3);
    expect(railFill(metrics, 2500)).toBeCloseTo(2 / 3);
    expect(railFill(metrics, 4500)).toBe(1);
    expect(railFill(metrics, 99999)).toBe(1);
  });

  it('dentro de un capítulo avanza en proporción a lo recorrido', () => {
    expect(railFill(metrics, 1500)).toBeCloseTo(0.5 / 3);
    expect(railFill(metrics, 3500)).toBeCloseTo(2.5 / 3);
  });

  it('nunca retrocede al avanzar', () => {
    let previous = 0;
    for (let line = 0; line <= 5000; line += 50) {
      const fill = railFill(metrics, line);
      expect(fill).toBeGreaterThanOrEqual(previous);
      previous = fill;
    }
  });

  it('en minimo avanza por pasos hasta la marca activa', () => {
    expect(steppedFill(-1, 3)).toBe(0);
    expect(steppedFill(0, 3)).toBe(0);
    expect(steppedFill(2, 3)).toBeCloseTo(2 / 3);
    expect(steppedFill(1, 0)).toBe(0);
  });

  it('sin capítulos no hay llenado', () => {
    expect(railFill({ tops: [], end: 0 }, 100)).toBe(0);
  });
});

describe('rail · visibilidad y medidas', () => {
  it('solo se ve mientras sus capítulos pasan por la pantalla', () => {
    expect(railVisible(metrics, 0, 800)).toBe(false);
    expect(railVisible(metrics, 500, 800)).toBe(true);
    expect(railVisible(metrics, 3000, 800)).toBe(true);
    expect(railVisible(metrics, 4400, 800)).toBe(false);
    expect(railVisible({ tops: [], end: 0 }, 0, 800)).toBe(false);
  });

  it('un capítulo que no está en la página toma la posición del anterior', () => {
    expect(fillMissing([100, null, 300])).toEqual([100, 100, 300]);
    expect(fillMissing([null, 200])).toEqual([0, 200]);
  });
});

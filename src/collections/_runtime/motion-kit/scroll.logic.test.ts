import { describe, expect, it } from 'vitest';

import {
  exitProgress,
  progressText,
  smoothToward,
  stepAt,
  stepToward,
  stickyProgress,
} from './scroll.logic';

describe('scroll · avance de un bloque fijado', () => {
  it('va de 0 (su borde llega arriba) a 1 (su final llega abajo)', () => {
    expect(stickyProgress(300, 2400, 800)).toBe(0);
    expect(stickyProgress(0, 2400, 800)).toBe(0);
    expect(stickyProgress(-800, 2400, 800)).toBe(0.5);
    expect(stickyProgress(-1600, 2400, 800)).toBe(1);
    expect(stickyProgress(-5000, 2400, 800)).toBe(1);
    expect(stickyProgress(-1599.4, 2400, 800)).toBe(1);
  });

  it('un bloque que no es más alto que la pantalla solo tiene antes y después', () => {
    expect(stickyProgress(10, 800, 800)).toBe(0);
    expect(stickyProgress(-1, 600, 800)).toBe(1);
  });
});

describe('scroll · salida por arriba', () => {
  it('empieza cuando el final del bloque cruza el umbral y termina arriba', () => {
    expect(exitProgress(700, 1000)).toBe(0);
    expect(exitProgress(620, 1000)).toBe(0);
    expect(exitProgress(350, 1000)).toBeCloseTo(0.5);
    expect(exitProgress(80, 1000)).toBe(1);
    expect(exitProgress(-50, 1000)).toBe(1);
  });

  it('sin ventana no hay salida', () => {
    expect(exitProgress(10, 0)).toBe(0);
  });
});

describe('scroll · suavizado', () => {
  it('sin suavizado llega directo', () => {
    expect(smoothToward(0, 1, 16, 0)).toBe(1);
  });

  it('se acerca sin pasarse y termina por llegar', () => {
    let value = 0;
    for (let frame = 0; frame < 20; frame += 1) {
      const next = smoothToward(value, 1, 16, 0.2);
      expect(next).toBeGreaterThanOrEqual(value);
      expect(next).toBeLessThanOrEqual(1);
      value = next;
    }
    expect(value).toBeGreaterThan(0.7);
    for (let frame = 0; frame < 400; frame += 1) value = smoothToward(value, 1, 16, 0.2);
    expect(value).toBe(1);
  });

  it('no depende de los cuadros por segundo', () => {
    const one = smoothToward(0, 1, 32, 0.3);
    const two = smoothToward(smoothToward(0, 1, 16, 0.3), 1, 16, 0.3);
    expect(one).toBeCloseTo(two, 5);
  });

  it('con un cuadro de 0 ms no se mueve', () => {
    expect(smoothToward(0.3, 1, 0, 0.3)).toBe(0.3);
  });
});

describe('scroll · transición con duración fija', () => {
  it('recorre el tramo completo en la duración pedida, en los dos sentidos', () => {
    expect(stepToward(0, 1, 350, 0.7)).toBeCloseTo(0.5);
    expect(stepToward(0.9, 1, 350, 0.7)).toBe(1);
    expect(stepToward(1, 0, 350, 0.7)).toBeCloseTo(0.5);
    expect(stepToward(0.1, 0, 350, 0.7)).toBe(0);
    expect(stepToward(0.2, 1, 16, 0)).toBe(1);
  });
});

describe('scroll · pasos y texto', () => {
  it('cuenta las marcas que ya pasaron', () => {
    expect(stepAt(0, [0.2, 0.5, 0.8])).toBe(0);
    expect(stepAt(0.2, [0.2, 0.5, 0.8])).toBe(1);
    expect(stepAt(0.1995, [0.2, 0.5, 0.8])).toBe(1);
    expect(stepAt(0.79, [0.2, 0.5, 0.8])).toBe(2);
    expect(stepAt(1, [0.2, 0.5, 0.8])).toBe(3);
    expect(stepAt(0.5, [])).toBe(0);
  });

  it('escribe el avance acotado y con cuatro decimales', () => {
    expect(progressText(0.123456)).toBe('0.1235');
    expect(progressText(4)).toBe('1.0000');
    expect(progressText(-1)).toBe('0.0000');
  });
});

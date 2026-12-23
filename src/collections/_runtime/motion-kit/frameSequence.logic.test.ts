import { describe, expect, it } from 'vitest';

import {
  fitRect,
  frameForProgress,
  frameStride,
  nearestLoaded,
  preloadOrder,
} from './frameSequence.logic';

describe('frameForProgress', () => {
  it('reparte el avance entre el primer y el último cuadro', () => {
    expect(frameForProgress(0, 40)).toBe(0);
    expect(frameForProgress(0.5, 41)).toBe(20);
    expect(frameForProgress(1, 40)).toBe(39);
  });

  it('recorta lo que se sale y aguanta valores raros', () => {
    expect(frameForProgress(-1, 40)).toBe(0);
    expect(frameForProgress(3, 40)).toBe(39);
    expect(frameForProgress(Number.NaN, 40)).toBe(0);
    expect(frameForProgress(0.7, 1)).toBe(0);
    expect(frameForProgress(0.7, 0)).toBe(0);
  });

  it('con salto de 2 (suave) solo devuelve cuadros pares y nunca se pasa del último', () => {
    for (let step = 0; step <= 100; step += 1) {
      const frame = frameForProgress(step / 100, 40, 2);
      expect(frame % 2).toBe(0);
      expect(frame).toBeLessThanOrEqual(38);
    }
    expect(frameForProgress(1, 40, 2)).toBe(38);
    expect(frameForProgress(1, 41, 2)).toBe(40);
  });

  it('el nivel decide el salto', () => {
    expect(frameStride('cine')).toBe(1);
    expect(frameStride('suave')).toBe(2);
  });
});

describe('preloadOrder', () => {
  it('pide primero el inicial, luego una pasada gruesa con el último, y después el resto', () => {
    const order = preloadOrder(20, 5);
    expect(order.slice(0, 5)).toEqual([0, 5, 10, 15, 19]);
    expect(order).toHaveLength(20);
    expect([...order].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, i) => i));
  });

  it('no repite ningún cuadro', () => {
    const order = preloadOrder(40, 8);
    expect(new Set(order).size).toBe(order.length);
    expect(order[0]).toBe(0);
  });

  it('con salto de 2 solo pide los cuadros que se van a usar', () => {
    const order = preloadOrder(40, 5, 2);
    expect(order).toHaveLength(20);
    expect(order.every((index) => index % 2 === 0)).toBe(true);
    expect(order).toContain(38);
    // La pasada gruesa se ajusta al salto: 4 en vez de 5.
    expect(order.slice(0, 4)).toEqual([0, 4, 8, 12]);
  });

  it('aguanta secuencias mínimas', () => {
    expect(preloadOrder(0, 5)).toEqual([]);
    expect(preloadOrder(1, 5)).toEqual([0]);
    expect(preloadOrder(3, 0)).toEqual([0, 1, 2]);
  });
});

describe('nearestLoaded', () => {
  it('devuelve el propio cuadro si ya llegó', () => {
    expect(nearestLoaded([1, 1, 1], 1)).toBe(1);
  });

  it('busca el cargado más cercano, antes o después', () => {
    const loaded = new Uint8Array(20);
    loaded[0] = 1;
    loaded[10] = 1;
    expect(nearestLoaded(loaded, 3)).toBe(0);
    expect(nearestLoaded(loaded, 7)).toBe(10);
    expect(nearestLoaded(loaded, 19)).toBe(10);
    // En un empate gana el anterior: no adelanta la animación.
    expect(nearestLoaded(loaded, 5)).toBe(0);
  });

  it('devuelve −1 si aún no hay ninguno', () => {
    expect(nearestLoaded(new Uint8Array(5), 2)).toBe(-1);
    expect(nearestLoaded([], 0)).toBe(-1);
  });

  it('recorta índices fuera de la secuencia', () => {
    expect(nearestLoaded([0, 0, 1], 99)).toBe(2);
    expect(nearestLoaded([1, 0, 0], -4)).toBe(0);
  });
});

describe('fitRect', () => {
  it('cover llena el destino y centra lo que sobra', () => {
    expect(fitRect(400, 200, 100, 100, 'cover')).toEqual({ x: -50, y: 0, width: 200, height: 100 });
    expect(fitRect(200, 400, 100, 100)).toEqual({ x: 0, y: -50, width: 100, height: 200 });
  });

  it('contain mete la imagen entera', () => {
    expect(fitRect(400, 200, 100, 100, 'contain')).toEqual({ x: 0, y: 25, width: 100, height: 50 });
  });

  it('sin tamaño de origen usa el destino completo', () => {
    expect(fitRect(0, 0, 80, 60)).toEqual({ x: 0, y: 0, width: 80, height: 60 });
  });
});

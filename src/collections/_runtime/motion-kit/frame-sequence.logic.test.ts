import { describe, expect, it } from 'vitest';

import { fitRect, frameAt, frameStride, nearestLoaded, preloadPlan } from './frame-sequence.logic';

describe('FrameSequence', () => {
  it('convierte el avance del scroll en un cuadro', () => {
    expect(frameAt(0, 0, 47)).toBe(0);
    expect(frameAt(1, 0, 47)).toBe(47);
    expect(frameAt(0.5, 0, 48)).toBe(24);
    expect(frameAt(-1, 10, 20)).toBe(10);
    expect(frameAt(9, 10, 20)).toBe(20);
  });

  it('en suave usa uno de cada dos cuadros', () => {
    expect(frameStride('cine')).toBe(1);
    expect(frameStride('suave')).toBe(2);
    for (let step = 0; step <= 20; step += 1) {
      expect(frameAt(step / 20, 0, 47, 2) % 2).toBe(0);
    }
    expect(frameAt(1, 0, 47, 2)).toBe(46);
  });

  it('el plan de precarga empieza por el cuadro actual y su vecindario', () => {
    const plan = preloadPlan(0, 59, 30, { window: 3, coarse: 10 });
    expect(plan[0]).toBe(30);
    expect(plan.slice(0, 7).sort((a, b) => a - b)).toEqual([27, 28, 29, 30, 31, 32, 33]);
  });

  it('después del vecindario hace la pasada gruesa de toda la secuencia', () => {
    const plan = preloadPlan(0, 59, 30, { window: 3, coarse: 10 });
    const coarse = plan.slice(7, 13);
    expect(coarse.sort((a, b) => a - b)).toEqual([0, 10, 20, 40, 50, 59]);
  });

  it('el plan incluye cada cuadro una sola vez', () => {
    const plan = preloadPlan(5, 64, 5);
    expect(plan).toHaveLength(60);
    expect(new Set(plan).size).toBe(60);
    expect(Math.min(...plan)).toBe(5);
    expect(Math.max(...plan)).toBe(64);
  });

  it('con paso 2 solo planea los cuadros que se van a usar', () => {
    const plan = preloadPlan(0, 47, 10, { stride: 2 });
    expect(plan).toHaveLength(24);
    expect(plan.every((frame) => frame % 2 === 0)).toBe(true);
    expect(preloadPlan(10, 5, 0)).toEqual([]);
  });

  it('si el cuadro no ha llegado, usa el más cercano', () => {
    expect(nearestLoaded(10, [0, 8, 16])).toBe(8);
    expect(nearestLoaded(12, [8, 16])).toBe(8);
    expect(nearestLoaded(3, [])).toBe(-1);
    expect(nearestLoaded(5, new Set([5]))).toBe(5);
  });

  it('calcula dónde dibujar para cubrir o caber', () => {
    const image = { width: 200, height: 100 };
    const canvas = { width: 100, height: 100 };
    expect(fitRect(image, canvas, 'cover')).toEqual({ x: -50, y: 0, width: 200, height: 100 });
    expect(fitRect(image, canvas, 'contain')).toEqual({ x: 0, y: 25, width: 100, height: 50 });
    expect(fitRect(image, canvas, 'cover', { x: 0, y: 0 }).x).toBe(0);
    expect(fitRect({ width: 0, height: 0 }, canvas, 'cover').width).toBe(0);
  });
});

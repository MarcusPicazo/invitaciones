import { describe, expect, it } from 'vitest';

import { BRUSH_EDGE, brushEdge, brushMask } from './brush';

const xs = (progress: number) => brushEdge(progress).map((point) => Number.parseFloat(point));

describe('pincelada de Velo', () => {
  it('no pinta nada al empezar y lo tapa todo al terminar', () => {
    expect(Math.max(...xs(0))).toBeLessThanOrEqual(0);
    expect(Math.min(...xs(1))).toBeGreaterThanOrEqual(100);
  });

  it('avanza de izquierda a derecha con el borde despeinado', () => {
    const half = xs(0.5);
    expect(new Set(half).size).toBeGreaterThan(half.length / 2);
    xs(0.2).forEach((x, index) => expect(x).toBeLessThan(half[index] ?? 0));
  });

  it('tapa por la izquierda y destapa hacia la derecha', () => {
    const size = { width: 390, height: 844 };
    const mask = brushMask as (
      progress: number,
      stage: 'cover' | 'uncover',
      size: object,
    ) => string;
    expect(mask(0.5, 'cover', size)).toMatch(/^polygon\(0% 0%, .+, 0% 100%\)$/);
    expect(mask(0.5, 'uncover', size)).toMatch(/^polygon\(.+, 100% 100%, 100% 0%\)$/);
  });

  it('el canto de las secciones es un trazo cerrado sin valores rotos', () => {
    expect(BRUSH_EDGE.startsWith('M0 48L')).toBe(true);
    expect(BRUSH_EDGE.endsWith('L1200 48Z')).toBe(true);
    expect(BRUSH_EDGE).not.toMatch(/NaN|undefined/);
  });
});

import { describe, expect, it } from 'vitest';

import { leafEdge, leafMask } from './leaf';
import { blobPath, WAX_DROP, WAX_PUDDLE, WAX_SEAL } from './wax';

const ys = (points: string[]) =>
  points.map((point) => Number(point.split(' ')[1]?.replace('%', '')));
const segments = (path: string) => (path.match(/C/g) ?? []).length;

describe('carta · la hoja que gira', () => {
  it('no tapa nada al empezar y lo tapa todo al terminar', () => {
    expect(Math.min(...ys(leafEdge(0)))).toBeGreaterThanOrEqual(100);
    expect(Math.max(...ys(leafEdge(1)))).toBeLessThanOrEqual(0);
  });

  it('la esquina derecha se levanta primero', () => {
    const edge = ys(leafEdge(0.5));
    expect(edge.at(-1)).toBeLessThan(edge[0] ?? 0);
  });

  it('da un polígono distinto al tapar y al destapar', () => {
    if (typeof leafMask !== 'function') throw new Error('la máscara debe ser una función');
    const size = { width: 390, height: 844 };
    const cover = leafMask(0.4, 'cover', size);
    const uncover = leafMask(0.4, 'uncover', size);
    expect(cover).toMatch(/^polygon\(/);
    expect(uncover).toMatch(/^polygon\(0% 0%, 100% 0%/);
    expect(cover).not.toBe(uncover);
  });
});

describe('carta · el lacre', () => {
  it('las tres siluetas tienen los mismos tramos, para el morph', () => {
    expect(segments(WAX_SEAL)).toBe(14);
    expect(segments(WAX_PUDDLE)).toBe(14);
    expect(segments(WAX_DROP)).toBe(14);
  });

  it('la curva es cerrada y pasa por cada punto', () => {
    const path = blobPath([10, 10, 10, 10], 50, 50);
    expect(path.startsWith('M50 40')).toBe(true);
    expect(path.endsWith('Z')).toBe(true);
    expect(path).toContain('60 50');
    expect(blobPath([1, 2])).toBe('');
  });
});

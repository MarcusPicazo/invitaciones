import { describe, expect, it } from 'vitest';

import { actProgress, cleanMarks, pinnedLength, snapPoints } from './pinned.logic';

describe('pinned · tamaño', () => {
  it('dura entre media y ocho pantallas', () => {
    expect(pinnedLength(undefined)).toBe(2);
    expect(pinnedLength(3.5)).toBe(3.5);
    expect(pinnedLength(0)).toBe(0.5);
    expect(pinnedLength(99)).toBe(8);
    expect(pinnedLength(Number.NaN)).toBe(2);
  });
});

describe('pinned · marcas y aterrizajes', () => {
  it('ordena, acota y quita repetidas', () => {
    expect(cleanMarks([0.8, 0.2, 0.2, 4, -1, Number.NaN])).toEqual([0, 0.2, 0.8, 1]);
    expect(cleanMarks(undefined)).toEqual([]);
  });

  it('sin `snap` no hay puntos', () => {
    expect(snapPoints(false, [0.5])).toEqual([]);
    expect(snapPoints(undefined, [0.5])).toEqual([]);
  });

  it('`true` aterriza en el principio, cada marca y el final', () => {
    expect(snapPoints(true, [0.66, 0.33])).toEqual([0, 0.33, 0.66, 1]);
    expect(snapPoints(true, undefined)).toEqual([0, 1]);
  });

  it('un número reparte tramos iguales', () => {
    expect(snapPoints(4, undefined)).toEqual([0, 0.25, 0.5, 0.75, 1]);
    expect(snapPoints(1, undefined)).toEqual([0, 0.5, 1]);
    expect(snapPoints(40, undefined)).toHaveLength(13);
  });
});

describe('pinned · actos', () => {
  it('reparte el avance en tramos', () => {
    expect(actProgress(0.1, 0.2, 0.6)).toBe(0);
    expect(actProgress(0.4, 0.2, 0.6)).toBeCloseTo(0.5);
    expect(actProgress(0.9, 0.2, 0.6)).toBe(1);
    expect(actProgress(0.5, 0.5, 0.5)).toBe(1);
    expect(actProgress(0.4, 0.5, 0.5)).toBe(0);
  });
});

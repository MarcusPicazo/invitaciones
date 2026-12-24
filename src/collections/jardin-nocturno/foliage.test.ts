import { describe, expect, it } from 'vitest';

import { polygonInradius } from '../_runtime/motion-kit/curtain.logic';

import { transitionFrame } from '../_runtime/motion-kit/sceneTransition.logic';

import {
  boxOutline,
  branch,
  coverPoint,
  insidePolygon,
  leafClip,
  leafOutline,
  polygonPoints,
  seeded,
} from './foliage';

describe('follaje de Jardín Nocturno', () => {
  it('dibuja siempre la misma rama con la misma semilla', () => {
    const spec = { from: [0, 0], to: [200, 80], bend: 20, leaves: 6, size: 40, seed: 7 } as const;
    expect(branch(spec)).toEqual(branch(spec));
    expect(branch(spec).leaves).not.toBe(branch({ ...spec, seed: 8 }).leaves);
    expect(seeded(3)()).toBe(seeded(3)());
  });

  it('pone una hoja por nudo y una más en la punta', () => {
    const { leaves, stem } = branch({ from: [0, 0], to: [100, 0], leaves: 5, size: 30 });
    expect(leaves.match(/Z/g)).toHaveLength(6);
    expect(stem.startsWith('M0 0Q')).toBe(true);
    expect(`${stem}${leaves}`).not.toContain('NaN');
  });

  it('la hoja de la cortina encierra el origen con holgura', () => {
    const outline = leafOutline(14);
    expect(polygonInradius(outline)).toBeGreaterThan(0.25);
    expect(boxOutline(outline)).toHaveLength(outline.length);
  });

  it('la máscara de hoja termina conteniendo el marco entero', () => {
    const outline = leafOutline(12);
    const box = boxOutline(outline);
    const corners = (clip: string) =>
      [...clip.matchAll(/(-?[\d.]+)% (-?[\d.]+)%/g)].map(
        (match) => [(Number(match[1]) - 50) / 50, (Number(match[2]) - 50) / 50] as const,
      );
    // Al final, las cuatro esquinas del marco quedan dentro del polígono.
    const final = corners(leafClip(1, outline, box));
    const inside = (px: number, py: number) => {
      let hit = false;
      for (let i = 0, j = final.length - 1; i < final.length; j = i, i += 1) {
        const [xi, yi] = final[i] as readonly [number, number];
        const [xj, yj] = final[j] as readonly [number, number];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit;
      }
      return hit;
    };
    for (const [x, y] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const) {
      expect(inside(x, y), `esquina ${x},${y}`).toBe(true);
    }
    // Al empezar es una hoja chica, bien dentro del marco.
    for (const [x, y] of corners(leafClip(0, outline, box))) {
      expect(Math.abs(x)).toBeLessThan(0.6);
      expect(Math.abs(y)).toBeLessThan(0.6);
    }
    expect(leafClip(2, outline, box)).toBe(leafClip(1, outline, box));
  });

  it('sabe cuándo la hoja entre capítulos ya cubre la pantalla', () => {
    const square = polygonPoints('polygon(0px 0px, 10px 0px, 10px 10px, 0px 10px)');
    expect(square).toHaveLength(4);
    expect(insidePolygon(square, [5, 5])).toBe(true);
    expect(insidePolygon(square, [15, 5])).toBe(false);

    const size = { width: 390, height: 844 };
    for (const origin of [
      [0.18, 0.82],
      [0.84, 0.3],
      [0.5, 0.12],
    ] as const) {
      const clipAt = (progress: number) =>
        transitionFrame('leaf', progress, size, [origin[0], origin[1]]).panel.clip ?? '';
      const at = coverPoint(clipAt, size);
      // Cubre antes de terminar, y de ahí en adelante ya no deja esquinas fuera.
      expect(at).toBeGreaterThan(0.4);
      expect(at).toBeLessThan(1);
      const corners = [
        [1, 1],
        [389, 1],
        [1, 843],
        [389, 843],
      ] as const;
      for (const progress of [at, (at + 1) / 2, 0.999]) {
        const points = polygonPoints(clipAt(progress));
        expect(corners.every((corner) => insidePolygon(points, corner))).toBe(true);
      }
    }
    // Una máscara que nunca crece no cubre nunca.
    expect(coverPoint(() => 'polygon(0px 0px, 1px 0px, 1px 1px)', size)).toBe(1);
  });
});

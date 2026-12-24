import { describe, expect, it } from 'vitest';

import { coveringHalf, GUST, gustMask, placedPetal, showerPetals, trailCards } from './petals';

const size = { width: 390, height: 844 };
const mask = (progress: number, stage: 'cover' | 'uncover') =>
  typeof gustMask === 'function' ? gustMask(progress, stage, size) : '';

/** Puntos `[x, y]` de un `polygon(...)` en píxeles. */
const pointsOf = (clip: string) =>
  [...clip.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g)].map((match) => [
    Number(match[1]),
    Number(match[2]),
  ]);

/** ¿El punto está dentro del polígono? (regla de relleno normal, por número de vueltas). */
function inside(points: number[][], x: number, y: number): boolean {
  let winding = 0;
  for (let index = 0; index < points.length; index += 1) {
    const [x1, y1] = points[index] as [number, number];
    const [x2, y2] = points[(index + 1) % points.length] as [number, number];
    const side = (x2 - x1) * (y - y1) - (x - x1) * (y2 - y1);
    if (y1 <= y && y2 > y && side > 0) winding += 1;
    else if (y1 > y && y2 <= y && side < 0) winding -= 1;
  }
  return winding !== 0;
}

const corners = [
  [1, 1],
  [389, 1],
  [1, 843],
  [389, 843],
  [195, 422],
];

describe('gustMask (ráfaga de pétalos)', () => {
  it('no tapa nada al empezar ni al terminar de destapar', () => {
    for (const clip of [mask(0, 'cover'), mask(1, 'uncover')]) {
      const points = pointsOf(clip);
      expect(corners.some(([x, y]) => inside(points, x as number, y as number))).toBe(false);
    }
  });

  it('tapa toda la pantalla al terminar de tapar y al empezar a destapar', () => {
    for (const clip of [mask(1, 'cover'), mask(0, 'uncover')]) {
      const points = pointsOf(clip);
      for (const [x, y] of corners) expect(inside(points, x as number, y as number)).toBe(true);
    }
  });

  it('a medio camino hay varios pétalos y solo números válidos', () => {
    const clip = mask(0.4, 'cover');
    expect(clip.startsWith('polygon(')).toBe(true);
    expect(clip).not.toMatch(/NaN|Infinity/);
    expect(pointsOf(clip).length).toBeGreaterThan(40);
  });

  it('el último pétalo de la ráfaga alcanza a tapar desde su centro', () => {
    const last = GUST[GUST.length - 1];
    expect(last).toBeDefined();
    const half = coveringHalf(size, 195, 422);
    const petal = placedPetal(195, 422, half, 0.5).map(([x, y]) => [x, y]);
    for (const [x, y] of corners) expect(inside(petal, x as number, y as number)).toBe(true);
  });
});

describe('showerPetals (lluvia al confirmar)', () => {
  it('es la misma para la misma semilla y cubre todo el ancho', () => {
    const first = showerPetals(24);
    expect(showerPetals(24)).toEqual(first);
    expect(first).toHaveLength(24);
    expect(Math.min(...first.map((petal) => petal.left))).toBeLessThan(10);
    expect(Math.max(...first.map((petal) => petal.left))).toBeGreaterThan(90);
    for (const petal of first) {
      expect(petal.left).toBeGreaterThanOrEqual(0);
      expect(petal.left).toBeLessThanOrEqual(100);
      expect(petal.duration).toBeGreaterThan(2);
    }
  });

  it('sin pétalos no falla', () => {
    expect(showerPetals(0)).toEqual([]);
  });
});

describe('trailCards (tarjetas de la estela)', () => {
  const colors = {
    base: '#fbf3ee',
    petal: 'rgb(232, 180, 166)',
    petal2: '#f4e1da',
    heart: '#c96a4f',
  };

  it('devuelve SVG distintos como direcciones data:', () => {
    const cards = trailCards(colors, 4);
    expect(cards).toHaveLength(4);
    expect(new Set(cards).size).toBe(4);
    for (const card of cards) {
      expect(card.startsWith('data:image/svg+xml,')).toBe(true);
      expect(card).not.toContain('#');
      expect(card).not.toContain('"');
    }
  });

  it('descarta colores que romperían el SVG', () => {
    const [card] = trailCards({ ...colors, base: '"/><script>' }, 1);
    expect(card).not.toContain('script');
  });
});

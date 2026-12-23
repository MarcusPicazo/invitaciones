import { describe, expect, it } from 'vitest';

import { polygonInradius } from '../_runtime/motion-kit/curtain.logic';

import {
  constellationFrom,
  descent,
  guestSky,
  hashText,
  makeStars,
  projectStar,
  sphereSpots,
  starOutline,
  stepDust,
  strokeLength,
  strokeUpTo,
  tileSide,
  twinkle,
  wrapLine,
  type Point,
} from './stars';

describe('campo de estrellas', () => {
  it('es el mismo cielo en cada visita', () => {
    expect(makeStars(40, 7)).toEqual(makeStars(40, 7));
    expect(makeStars(40, 7)).not.toEqual(makeStars(40, 8));
    expect(hashText('Renata & Julián')).toBe(hashText('Renata & Julián'));
    expect(hashText('a')).not.toBe(hashText('b'));
  });

  it('reparte las estrellas dentro de la loseta y las ordena por color', () => {
    const stars = makeStars(300);
    expect(stars).toHaveLength(300);
    for (const star of stars) {
      expect(star.u).toBeGreaterThanOrEqual(0);
      expect(star.u).toBeLessThan(1);
      expect(star.depth).toBeGreaterThanOrEqual(0);
      expect(star.depth).toBeLessThanOrEqual(1);
    }
    const tints = stars.map((star) => star.tint);
    expect(tints).toEqual([...tints].sort((a, b) => a - b));
    expect(makeStars(-3)).toEqual([]);
  });

  it('la loseta tapa la pantalla aunque el cielo gire', () => {
    const view = { width: 390, height: 844 };
    expect(tileSide(view)).toBeGreaterThanOrEqual(Math.hypot(390, 844));
  });

  it('las estrellas cercanas se mueven más que las lejanas', () => {
    const view = { width: 400, height: 800 };
    const side = tileSide(view);
    const base = { u: 0.5, v: 0.5, size: 1, phase: 0, speed: 1, tint: 0 as const };
    const far = { ...base, depth: 0 };
    const near = { ...base, depth: 1 };
    const still = { angle: 0, panX: 0, panY: 0 };
    const moved = { angle: 0, panX: 40, panY: 0 };
    const farShift =
      projectStar(far, moved, view, side)[0] - projectStar(far, still, view, side)[0];
    const nearShift =
      projectStar(near, moved, view, side)[0] - projectStar(near, still, view, side)[0];
    expect(nearShift).toBeCloseTo(40);
    expect(farShift).toBeGreaterThan(0);
    expect(farShift).toBeLessThan(nearShift / 3);
  });

  it('gira alrededor del centro de la pantalla sin perder estrellas', () => {
    const view = { width: 400, height: 800 };
    const side = tileSide(view);
    const star = { u: 0.9, v: 0.5, depth: 1, size: 1, phase: 0, speed: 1, tint: 0 as const };
    const flat = projectStar(star, { angle: 0, panX: 0, panY: 0 }, view, side);
    const turned = projectStar(star, { angle: Math.PI / 2, panX: 0, panY: 0 }, view, side);
    const radius = Math.hypot(flat[0] - 200, flat[1] - 400);
    expect(Math.hypot(turned[0] - 200, turned[1] - 400)).toBeCloseTo(radius);
    // Un cuarto de vuelta lleva lo que estaba a la derecha hacia abajo.
    expect(turned[0]).toBeCloseTo(200);
    expect(turned[1]).toBeCloseTo(400 + radius);
    // Al desplazarse sin fin, la loseta se repite: la estrella sigue dentro.
    const far = projectStar(star, { angle: 0, panX: 0, panY: -side * 7.5 }, view, side);
    expect(Math.abs(far[1] - 400)).toBeLessThanOrEqual(side / 2);
  });

  it('el parpadeo nunca apaga ni satura una estrella', () => {
    const [star] = makeStars(1);
    if (!star) throw new Error('sin estrella');
    for (let time = 0; time < 20; time += 0.7) {
      const value = twinkle(star, time, 0.6);
      expect(value).toBeGreaterThan(0);
      expect(value).toBeLessThanOrEqual(1);
    }
    expect(twinkle(star, 3, 0)).toBe(twinkle(star, 9, 0));
  });

  it('la cámara baja solo en la segunda mitad del recorrido', () => {
    expect(descent(0, 1000)).toBe(0);
    expect(descent(500, 1000)).toBe(0);
    expect(descent(1000, 1000)).toBe(1);
    expect(descent(800, 1000)).toBeGreaterThan(0);
    expect(descent(800, 1000)).toBeLessThan(1);
    expect(descent(100, 0)).toBe(0);
  });
});

describe('cortina de estrella', () => {
  it('es un destello cerrado que rodea el origen', () => {
    const outline = starOutline(8, 0.34);
    expect(outline).toHaveLength(16);
    expect(outline[0]?.[1]).toBeCloseTo(-1);
    // El mayor círculo que cabe dentro marca cuánto crece para tapar la pantalla.
    expect(polygonInradius(outline)).toBeGreaterThan(0.2);
    expect(polygonInradius(outline)).toBeLessThanOrEqual(0.34);
  });
});

describe('constelación de los nombres', () => {
  // Dos renglones de puntos: una rejilla densa arriba y otra abajo.
  const cloud: number[] = [];
  for (let x = 0; x <= 20; x += 1) {
    for (let y = 0; y <= 4; y += 1) {
      cloud.push(x / 20, y / 10, x / 20, 0.55 + y / 10);
    }
  }

  it('saca un trazo en zigzag por renglón, de izquierda a derecha', () => {
    const strokes = constellationFrom(cloud, 2, 6);
    expect(strokes).toHaveLength(2);
    for (const stroke of strokes) {
      expect(stroke).toHaveLength(6);
      const xs = stroke.map((point) => point[0]);
      expect(xs).toEqual([...xs].sort((a, b) => a - b));
    }
    const [first] = strokes;
    // Alterna arriba y abajo.
    expect(first?.[0]?.[1]).toBeLessThan(first?.[1]?.[1] ?? 0);
    expect(first?.[2]?.[1]).toBeLessThan(first?.[1]?.[1] ?? 0);
  });

  it('parte los nombres largos por palabras', () => {
    expect(wrapLine('Vera')).toEqual(['Vera']);
    expect(wrapLine('& María Fernanda Guadalupe de los Ángeles', 16)).toEqual([
      '& María Fernanda',
      'Guadalupe de los',
      'Ángeles',
    ]);
    expect(wrapLine('Supercalifragilístico', 8)).toEqual(['Supercalifragilístico']);
    expect(wrapLine('   ')).toEqual([]);
  });

  it('no inventa trazos si no hay puntos', () => {
    expect(constellationFrom([], 2, 6)).toEqual([]);
    expect(constellationFrom([0.5, 0.5], 1, 6)).toEqual([]);
  });

  it('se une línea a línea', () => {
    const stroke: Point[] = [
      [0, 0],
      [1, 0],
      [1, 1],
    ];
    expect(strokeLength(stroke)).toBe(2);
    expect(strokeUpTo(stroke, 0)).toEqual([]);
    expect(strokeUpTo(stroke, 0.25)).toEqual([
      [0, 0],
      [0.5, 0],
    ]);
    expect(strokeUpTo(stroke, 0.75)).toEqual([
      [0, 0],
      [1, 0],
      [1, 0.5],
    ]);
    expect(strokeUpTo(stroke, 1)).toEqual(stroke);
  });

  it('la nube de puntos llega a su lugar y se frena', () => {
    const position = new Float32Array([0, 0, 100, 100]);
    const velocity = new Float32Array(4);
    const target = new Float32Array([50, 20, 10, 80]);
    let energy = 0;
    for (let frame = 0; frame < 400; frame += 1) {
      energy = stepDust(position, velocity, target, 1, 5, 1 / 60);
    }
    expect(position[0]).toBeCloseTo(50, 0);
    expect(position[3]).toBeCloseTo(80, 0);
    expect(energy).toBeLessThan(0.5);
    // Sin atracción, flota: no se acerca a su lugar.
    const loose = new Float32Array([0, 0]);
    stepDust(loose, new Float32Array(2), new Float32Array([50, 50]), 0, 5, 1 / 60);
    expect(loose[0]).toBe(0);
  });
});

describe('cielo de invitados', () => {
  it('reparte las estrellas dentro de la carta y las une en una sola constelación', () => {
    const stars = guestSky(12, 99);
    expect(stars).toHaveLength(12);
    expect(stars[0]?.link).toBeUndefined();
    stars.forEach((star, index) => {
      expect(Math.hypot(star.x - 0.5, star.y - 0.5)).toBeLessThanOrEqual(0.41);
      if (index > 0) {
        expect(star.link).toBeGreaterThanOrEqual(0);
        expect(star.link).toBeLessThan(index);
      }
    });
    expect(guestSky(12, 99)).toEqual(stars);
    expect(guestSky(0, 1)).toEqual([]);
  });

  it('no las amontona', () => {
    const stars = guestSky(10, 3);
    for (let a = 0; a < stars.length; a += 1) {
      for (let b = a + 1; b < stars.length; b += 1) {
        const first = stars[a];
        const second = stars[b];
        if (!first || !second) continue;
        expect(Math.hypot(first.x - second.x, first.y - second.y)).toBeGreaterThan(0.06);
      }
    }
  });
});

describe('esfera del álbum', () => {
  it('reparte las fotos sin llegar a los polos', () => {
    const spots = sphereSpots(14);
    expect(spots).toHaveLength(14);
    for (const spot of spots) {
      expect(Math.abs(spot.pitch)).toBeLessThanOrEqual(52.001);
      expect(spot.yaw).toBeGreaterThanOrEqual(0);
      expect(spot.yaw).toBeLessThan(360);
    }
    expect(spots[0]?.pitch).toBeCloseTo(52);
    expect(spots.at(-1)?.pitch).toBeCloseTo(-52);
    expect(sphereSpots(1)[0]?.pitch).toBeCloseTo(0);
  });
});

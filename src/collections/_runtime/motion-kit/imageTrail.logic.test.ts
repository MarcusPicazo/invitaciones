import { describe, expect, it } from 'vitest';

import { createTrail, shouldSpawn, spawn, TRAIL_POOL, trailTilt } from './imageTrail.logic';

describe('ImageTrail', () => {
  it('el primer movimiento dentro de la zona siempre suelta una foto', () => {
    expect(shouldSpawn(createTrail(), 10, 10, 90)).toBe(true);
  });

  it('después, solo cuando el puntero recorre la distancia pedida', () => {
    const trail = createTrail();
    spawn(trail, 100, 100, 5);
    expect(shouldSpawn(trail, 150, 100, 90)).toBe(false);
    expect(shouldSpawn(trail, 100, 189, 90)).toBe(false);
    expect(shouldSpawn(trail, 190, 100, 90)).toBe(true);
    // En diagonal cuenta la distancia real.
    expect(shouldSpawn(trail, 164, 164, 90)).toBe(true);
  });

  it('recorre las fotos en orden y recicla el pool de 12', () => {
    const trail = createTrail();
    const drops = Array.from({ length: 14 }, (_, index) => spawn(trail, index * 100, 0, 5));
    expect(drops.map((drop) => drop.image)).toEqual([0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 0, 1, 2, 3]);
    expect(drops.map((drop) => drop.slot).slice(10)).toEqual([10, 11, 0, 1]);
    expect(TRAIL_POOL).toBe(12);
    // La más nueva queda encima.
    expect(drops.map((drop) => drop.order)).toEqual(drops.map((_, index) => index + 1));
  });

  it('al salir de la zona, la siguiente entrada vuelve a soltar al instante', () => {
    const trail = createTrail();
    spawn(trail, 0, 0, 3);
    trail.started = false;
    expect(shouldSpawn(trail, 1, 1, 90)).toBe(true);
  });

  it('no falla con una lista vacía ni con un umbral de 0', () => {
    const trail = createTrail();
    expect(spawn(trail, 0, 0, 0).image).toBe(0);
    expect(shouldSpawn(trail, 0, 0, 0)).toBe(false);
    expect(shouldSpawn(trail, 1, 0, 0)).toBe(true);
  });

  it('el giro es estable y discreto', () => {
    for (let index = 0; index < 40; index += 1) {
      expect(trailTilt(index)).toBe(trailTilt(index));
      expect(Math.abs(trailTilt(index))).toBeLessThanOrEqual(9);
    }
    expect(
      new Set(Array.from({ length: 12 }, (_, index) => trailTilt(index))).size,
    ).toBeGreaterThan(8);
  });
});

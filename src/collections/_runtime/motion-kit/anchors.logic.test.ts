import { describe, expect, it } from 'vitest';

import { anchorPosition, cineDuration, nearestAnchor, nextAnchor } from './anchors.logic';

const anchors = [0, 800, 1600, 2400];

describe('Anchors', () => {
  it('encuentra el ancla más cercana', () => {
    expect(nearestAnchor(anchors, 700)).toBe(1);
    expect(nearestAnchor(anchors, 1250)).toBe(2);
    expect(nearestAnchor(anchors, 1150)).toBe(1);
    expect(nearestAnchor([1600, 0, 800], 790)).toBe(2);
  });

  it('no aterriza si el ancla queda lejos o si ya está en ella', () => {
    expect(nearestAnchor(anchors, 400, 240)).toBe(-1);
    expect(nearestAnchor(anchors, 600, 240)).toBe(1);
    expect(nearestAnchor(anchors, 800)).toBe(-1);
    expect(nearestAnchor(anchors, 801)).toBe(-1);
    expect(nearestAnchor([], 100)).toBe(-1);
  });

  it('el modo Cine va siempre a la siguiente ancla hacia abajo', () => {
    expect(nextAnchor(anchors, 0)).toBe(1);
    expect(nextAnchor(anchors, 799)).toBe(2);
    expect(nextAnchor(anchors, 1000)).toBe(2);
    expect(nextAnchor(anchors, 2400)).toBe(-1);
    expect(nextAnchor([1600, 800], 0)).toBe(1);
  });

  it('la duración del recorrido tiene piso y techo', () => {
    expect(cineDuration(520, 260)).toBe(2);
    expect(cineDuration(10, 260)).toBe(1.2);
    expect(cineDuration(100_000, 260)).toBe(9);
    expect(cineDuration(-520, 260)).toBe(2);
    expect(cineDuration(500, 0)).toBe(1.2);
  });

  it('la posición de un ancla no se pasa del final del documento', () => {
    expect(anchorPosition(300, 500, 5000)).toBe(800);
    expect(anchorPosition(300, 4900, 5000)).toBe(5000);
    expect(anchorPosition(-900, 500, 5000)).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';

import {
  archPoints,
  bandCount,
  bandScale,
  contentOpacity,
  coverRadius,
  diagonalClip,
  edgeClip,
  irisClip,
  maskClip,
  petalPoints,
  polygonInradius,
  shapeClip,
  waveProfile,
  type Point,
} from './curtain.logic';

const size = { width: 400, height: 300 };

/** Números de un `clip-path`, en orden. */
const numbers = (clip: string) => (clip.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe('curtain · iris', () => {
  it('el radio alcanza la esquina más lejana', () => {
    expect(coverRadius(size, [0.5, 0.5])).toBe(250);
    expect(coverRadius(size, [0, 0])).toBe(500);
    expect(coverRadius(size, [1, 0])).toBe(500);
  });

  it('al tapar es un círculo que crece desde el origen', () => {
    expect(irisClip(0, 'cover', size)).toBe('circle(0px at 200px 150px)');
    expect(irisClip(1, 'cover', size)).toBe('circle(255px at 200px 150px)');
    expect(irisClip(1, 'cover', size, [0, 1])).toBe('circle(510px at 0px 300px)');
  });

  it('al destapar es un hueco par-impar del mismo tamaño', () => {
    const clip = irisClip(0.5, 'uncover', size);
    expect(clip.startsWith('path(evenodd, "M0 0H400V300H0Z')).toBe(true);
    expect(clip).toContain('a127.5 127.5 0 1 0 255 0');
  });

  it('acota el avance', () => {
    expect(irisClip(3, 'cover', size)).toBe(irisClip(1, 'cover', size));
    expect(irisClip(-1, 'cover', size)).toBe(irisClip(0, 'cover', size));
  });
});

describe('curtain · diagonal', () => {
  it('empieza vacía y termina tapando todo', () => {
    expect(diagonalClip(0, 'cover')).toBe('polygon(0% 0%, 0% 0%, -28% 100%, 0% 100%)');
    expect(diagonalClip(1, 'cover')).toBe('polygon(0% 0%, 128% 0%, 100% 100%, 0% 100%)');
  });

  it('destapa en el mismo sentido', () => {
    expect(diagonalClip(0, 'uncover')).toBe('polygon(0% 0%, 200% 0%, 200% 100%, -28% 100%)');
    expect(diagonalClip(1, 'uncover')).toBe('polygon(128% 0%, 200% 0%, 200% 100%, 100% 100%)');
  });
});

describe('curtain · máscara con forma', () => {
  const square: Point[] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

  it('calcula el círculo inscrito', () => {
    expect(polygonInradius(square)).toBe(1);
    expect(polygonInradius([])).toBe(0);
    expect(polygonInradius(petalPoints())).toBeGreaterThan(0.3);
    expect(polygonInradius(archPoints())).toBeGreaterThan(0.3);
  });

  it('a avance completo la forma contiene toda la superficie', () => {
    const [x1, y1, x2, , , y3] = numbers(shapeClip(1, 'cover', size, square));
    expect(x1).toBeLessThanOrEqual(0);
    expect(y1).toBeLessThanOrEqual(0);
    expect(x2).toBeGreaterThanOrEqual(size.width);
    expect(y3).toBeGreaterThanOrEqual(size.height);
  });

  it('a avance cero la forma no ocupa nada', () => {
    expect(shapeClip(0, 'cover', size, square)).toBe(
      'polygon(200px 150px, 200px 150px, 200px 150px, 200px 150px)',
    );
  });

  it('al destapar rodea la forma con el rectángulo completo', () => {
    const clip = shapeClip(0.5, 'uncover', size, square);
    expect(clip.startsWith('polygon(evenodd, 0px 0px, 400px 0px, 400px 300px, 0px 300px')).toBe(
      true,
    );
    expect(clip.endsWith('0px 0px)')).toBe(true);
  });

  it('sin forma válida usa el iris', () => {
    expect(shapeClip(0.5, 'cover', size, [])).toBe(irisClip(0.5, 'cover', size));
    expect(maskClip(undefined, 0.5, 'cover', size)).toBe(irisClip(0.5, 'cover', size));
  });

  it('acepta una función de la colección', () => {
    const clip = maskClip(
      (progress, stage) => `inset(${progress * 100}% ${stage})`,
      0.25,
      'cover',
      size,
    );
    expect(clip).toBe('inset(25% cover)');
  });
});

describe('curtain · máscara de borde (ola)', () => {
  const profile = waveProfile(5, 1);

  it('el perfil va de 0 a 1', () => {
    expect(profile).toHaveLength(5);
    expect(Math.min(...profile)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...profile)).toBeLessThanOrEqual(1);
  });

  it('al tapar empieza por debajo y termina por encima de la superficie', () => {
    const start = numbers(edgeClip(0, 'cover', profile, 0.2));
    const end = numbers(edgeClip(1, 'cover', profile, 0.2));
    // Los puntos del borde son los 5 primeros pares (x, y).
    const edgeY = (values: number[]) => values.slice(0, 10).filter((_, index) => index % 2 === 1);
    expect(Math.min(...edgeY(start))).toBeGreaterThanOrEqual(100);
    expect(Math.max(...edgeY(end))).toBeLessThanOrEqual(0);
  });

  it('al destapar cierra el polígono por arriba', () => {
    const clip = edgeClip(0.5, 'uncover', profile, 0.2);
    expect(clip.endsWith('100% -21%, 0% -21%)')).toBe(true);
    expect(maskClip({ kind: 'edge', profile, depth: 0.2 }, 0.5, 'uncover', size)).toBe(clip);
  });
});

describe('curtain · bandas', () => {
  it('limita el número de bandas', () => {
    expect(bandCount(undefined)).toBe(5);
    expect(bandCount(1)).toBe(2);
    expect(bandCount(40)).toBe(12);
    expect(bandCount(6.4)).toBe(6);
  });

  it('todas empiezan cerradas y terminan abiertas al tapar', () => {
    for (let index = 0; index < 5; index += 1) {
      expect(bandScale(0, 'cover', index, 5)).toBe(0);
      expect(bandScale(1, 'cover', index, 5)).toBe(1);
      expect(bandScale(0, 'uncover', index, 5)).toBe(1);
      expect(bandScale(1, 'uncover', index, 5)).toBe(0);
    }
  });

  it('salen escalonadas: la primera va por delante de la última', () => {
    expect(bandScale(0.4, 'cover', 0, 5)).toBeGreaterThan(bandScale(0.4, 'cover', 4, 5));
  });

  it('el contenido aparece al final de tapar y se va al principio de destapar', () => {
    expect(contentOpacity(0.3, 'cover')).toBe(0);
    expect(contentOpacity(1, 'cover')).toBe(1);
    expect(contentOpacity(0, 'uncover')).toBe(1);
    expect(contentOpacity(0.5, 'uncover')).toBe(0);
  });
});

import { describe, expect, it } from 'vitest';

import {
  altarGlow,
  archCamera,
  archPath,
  ARCH_REST,
  openingStage,
  roman,
  sealPath,
  stationOpacities,
  voussoirPath,
  wallPath,
} from './geometry';

const commands = (path: string) => path.replace(/[^A-Za-z]/g, '');

describe('roman', () => {
  it('escribe los numerales de las secciones', () => {
    expect([1, 2, 3, 4, 5, 9, 10, 12].map(roman)).toEqual([
      'I',
      'II',
      'III',
      'IV',
      'V',
      'IX',
      'X',
      'XII',
    ]);
    expect(roman(2027)).toBe('MMXXVII');
  });

  it('fuera de rango devuelve el número', () => {
    expect(roman(0)).toBe('0');
    expect(roman(4000)).toBe('4000');
    expect(roman(1.5)).toBe('1.5');
  });
});

describe('trazos', () => {
  it('el sello y el arco tienen la misma secuencia de comandos (para MorphSVG)', () => {
    expect(commands(sealPath())).toBe(commands(archPath()));
    expect(commands(archPath())).toBe('MLCCLCCZ');
  });

  it('el arco arranca en la jamba izquierda y sube hasta la clave', () => {
    const path = archPath(400, 800, 300, 500);
    expect(path.startsWith('M100 900L100 300')).toBe(true);
    expect(path).toContain('300 100');
  });

  it('el muro rodea al vano y las dovelas llevan su trasdós', () => {
    expect(wallPath('X')).toMatch(/^M-1000 -400H1600V1400H-1000ZX$/);
    expect(voussoirPath().match(/L/g)).toHaveLength(13);
    expect(voussoirPath()).not.toContain('NaN');
  });
});

describe('openingStage', () => {
  it('empieza con la llegada a la vista y termina sin tapar nada', () => {
    const start = openingStage(0);
    expect(start.night).toBe(0);
    expect(start.wall).toBe(0);
    expect(start.backdrop).toBe(1);
    expect(start.push).toBe(1);
    const end = openingStage(1);
    expect(end.night).toBe(0);
    expect(end.light).toBe(0);
    expect(end.names).toBe(0);
    expect(end.wall).toBe(0);
    expect(end.backdrop).toBe(0);
    expect(end.push).toBe(10);
  });

  it('la luz entra antes de que aparezcan los nombres y de cruzar el arco', () => {
    const lit = openingStage(0.5);
    expect(lit.night).toBe(1);
    expect(lit.light).toBe(1);
    expect(lit.slit).toBeGreaterThan(0.5);
    expect(lit.push).toBe(1);
    expect(openingStage(0.62).names).toBe(1);
    expect(openingStage(0.62).slit).toBe(1);
  });

  it('el fondo de la llegada solo se quita cuando la luz ya llena el vano', () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const stage = openingStage(p);
      if (stage.backdrop === 0) expect(stage.slit).toBe(1);
      for (const value of Object.values(stage)) expect(Number.isFinite(value)).toBe(true);
    }
  });

  it('acota el avance', () => {
    expect(openingStage(-1)).toEqual(openingStage(0));
    expect(openingStage(2)).toEqual(openingStage(1));
  });
});

describe('archCamera', () => {
  it('en reposo los arcos se ven uno dentro del otro', () => {
    expect(archCamera(0)).toEqual(ARCH_REST.map((scale) => ({ scale, opacity: 1 })));
  });

  it('se cruzan en orden y el último queda enmarcando el altar', () => {
    const crossed = (progress: number) =>
      archCamera(progress).map((arch) => (arch.opacity === 0 ? 1 : 0));
    expect(crossed(0.3)).toEqual([0, 0, 0]);
    expect(crossed(0.7)).toEqual([1, 0, 0]);
    expect(crossed(1)).toEqual([1, 1, 0]);
    expect(archCamera(1)[2]?.opacity).toBeGreaterThan(0.5);
  });

  it('la escala nunca retrocede', () => {
    let last = 0;
    for (let p = 0; p <= 1; p += 0.05) {
      const scale = archCamera(p)[0]?.scale ?? 0;
      expect(scale).toBeGreaterThanOrEqual(last);
      last = scale;
    }
  });
});

describe('stationOpacities', () => {
  it('la primera parada se ve desde el inicio y el altar al final', () => {
    expect(stationOpacities(3, 0)).toEqual([1, 0, 0, 0]);
    expect(stationOpacities(3, 1)).toEqual([0, 0, 0, 1]);
  });

  it('nunca hay dos paradas llenas a la vez', () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const full = stationOpacities(3, p).filter((value) => value > 0.6);
      expect(full.length).toBeLessThanOrEqual(1);
    }
  });

  it('con una sola parada también llega al altar', () => {
    expect(stationOpacities(1, 0.25)).toEqual([1, 0]);
    expect(stationOpacities(1, 0.9)).toEqual([0, 1]);
    expect(stationOpacities(0, 1)).toHaveLength(2);
  });
});

describe('altarGlow', () => {
  it('crece con el avance', () => {
    expect(altarGlow(0)).toBe(0.35);
    expect(altarGlow(1)).toBe(1);
    expect(altarGlow(0.5)).toBeGreaterThan(altarGlow(0.2));
  });
});

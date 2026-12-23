import { describe, expect, it } from 'vitest';

import {
  crestSecond,
  lightFor,
  lightVars,
  nextPrint,
  ripple,
  skyAt,
  STRIDE,
  swash,
  tideEdge,
  tideMask,
  tideOpening,
  wavePath,
} from './tide';

const SIZE = { width: 390, height: 844 };

describe('luz según la hora del evento', () => {
  it('a mediodía es blanca y el sol va alto; al atardecer es dorada y va bajo, a la derecha', () => {
    const noon = lightFor('12:45');
    const golden = lightFor('17:30');
    expect(noon.phase).toBe('day');
    expect(golden.phase).toBe('golden');
    expect(golden.warmth).toBeGreaterThan(noon.warmth);
    expect(golden.y).toBeGreaterThan(noon.y);
    expect(golden.x).toBeGreaterThan(noon.x);
  });

  it('distingue el amanecer de la tarde y la noche', () => {
    expect(lightFor('07:00').phase).toBe('dawn');
    expect(lightFor('21:00').phase).toBe('night');
    expect(lightFor('04:30').phase).toBe('night');
  });

  it('siempre cae dentro del cuadro, también con horas raras', () => {
    for (const clock of ['00:00', '06:00', '11:59', '19:29', '19:30', '23:59', 'x']) {
      const light = lightFor(clock);
      for (const value of [light.x, light.y, light.warmth]) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }
    }
  });

  it('se entrega como variables CSS con unidades', () => {
    expect(lightVars({ phase: 'golden', x: 0.7, y: 0.385, warmth: 0.82 })).toEqual({
      '--mr-sun-x': '70%',
      '--mr-sun-y': '38.5%',
      '--mr-warm': '82%',
    });
  });
});

describe('vaivén de la ola', () => {
  it('descansa, sube hasta arriba y vuelve a bajar en cada ciclo', () => {
    expect(swash(0, 9)).toBe(0);
    expect(swash(crestSecond(9), 9)).toBeCloseTo(1, 5);
    expect(swash(8.9, 9)).toBe(0);
    expect(swash(9 + crestSecond(9), 9)).toBeCloseTo(1, 5);
  });

  it('sube más rápido de lo que baja y nunca se sale de 0 a 1', () => {
    expect(swash(1, 9)).toBeGreaterThan(swash(7, 9));
    for (let second = -3; second < 20; second += 0.37) {
      expect(swash(second, 9)).toBeGreaterThanOrEqual(0);
      expect(swash(second, 9)).toBeLessThanOrEqual(1);
    }
    expect(swash(3, 0)).toBe(0);
  });

  it('el borde ondula sin pasarse de su amplitud', () => {
    for (let x = 0; x <= 1; x += 0.05) {
      expect(Math.abs(ripple(x, 12.3, 2))).toBeLessThanOrEqual(1);
    }
  });
});

describe('barrido de ola (cortina)', () => {
  it('al tapar empieza sin cubrir nada y termina cubriendo toda la pantalla', () => {
    const ys = (level: number) =>
      tideEdge(level, 0).map((point) => Number(point.split(' ')[1]?.replace('%', '')));
    expect(Math.min(...ys(0))).toBeGreaterThanOrEqual(100);
    expect(Math.max(...ys(1))).toBeLessThanOrEqual(0);
  });

  it('al destapar el agua se retira por donde vino', () => {
    if (typeof tideMask !== 'function') throw new Error('la máscara es una función');
    expect(tideMask(0, 'uncover', SIZE)).toContain('100% 120%');
    const covered = tideMask(1, 'cover', SIZE);
    const leaving = tideMask(1, 'uncover', SIZE);
    expect(covered).toMatch(/^polygon\(/);
    // Tapada del todo, el borde queda arriba; al terminar de destapar, abajo.
    expect(covered).toMatch(/^polygon\(0% -/);
    expect(leaving).toMatch(/^polygon\(0% 1\d\d/);
  });

  it('el canto quieto es un trazo cerrado del ancho pedido', () => {
    const path = wavePath(1200, 60, 1);
    expect(path.startsWith('M0 60L0 ')).toBe(true);
    expect(path.endsWith('L1200 60Z')).toBe(true);
  });
});

describe('apertura', () => {
  it('el agua espera abajo, cubre la pantalla a media apertura y termina fuera', () => {
    expect(tideOpening(0).layers).toEqual([86, 83, 80]);
    expect(tideOpening(0).backdrop).toBe(1);
    for (const layer of tideOpening(0.36).layers) expect(layer).toBeLessThanOrEqual(0);
    expect(tideOpening(0.36).backdrop).toBe(0);
    for (const layer of tideOpening(1).layers) expect(layer).toBeGreaterThanOrEqual(100);
  });

  it('la lámina de enfrente es la última en irse', () => {
    const [back, middle, front] = tideOpening(0.7).layers;
    expect(back).toBeGreaterThan(middle);
    expect(middle).toBeGreaterThan(front);
  });

  it('al repetirla el agua entra desde fuera de la pantalla', () => {
    expect(tideOpening(0, 104).layers).toEqual([110, 107, 104]);
  });
});

describe('panorámica del día a la noche', () => {
  it('empieza de día, pasa por el atardecer y termina de noche', () => {
    expect(skyAt(0)).toEqual({ pan: 0, sunset: 0, night: 0, sun: 0 });
    const dusk = skyAt(0.6);
    expect(dusk.sunset).toBeGreaterThan(0.9);
    expect(dusk.night).toBeLessThan(0.1);
    const end = skyAt(1);
    expect(end.night).toBe(1);
    expect(end.sunset).toBe(0);
    expect(end.sun).toBe(1);
  });
});

describe('huellas en la arena', () => {
  it('la primera huella cae donde toca el dedo', () => {
    expect(nextPrint(undefined, 40, 90)).toMatchObject({ x: 40, y: 90, side: 1, washed: 0 });
  });

  it('no deja otra hasta avanzar un paso, y alterna los pies', () => {
    const first = nextPrint(undefined, 0, 0);
    if (!first) throw new Error('falta la primera huella');
    expect(nextPrint(first, STRIDE - 1, 0)).toBeNull();
    const second = nextPrint(first, STRIDE + 6, 0);
    expect(second?.side).toBe(-1);
    expect(second?.angle).toBeCloseTo(0, 5);
    // Caminando hacia la derecha, el pie izquierdo queda arriba de la línea.
    expect(second?.y).toBeLessThan(0);
    const third = second ? nextPrint(second, second.x + STRIDE + 6, second.y) : null;
    expect(third?.side).toBe(1);
  });
});

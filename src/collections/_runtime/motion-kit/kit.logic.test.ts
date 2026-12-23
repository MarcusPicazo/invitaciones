import { describe, expect, it } from 'vitest';

import { bandDelay, curtainTimings, diagonalClip, irisRadius } from './curtain.logic';
import { nextSlot, shouldSpawn, TRAIL_POOL_SIZE, trailPoolSize } from './image-trail.logic';
import { introOpeningMs } from './Intro';
import { magneticOffset, magneticStrength } from './magnetic.logic';
import { railPosition, steppedProgress } from './rail.logic';
import { layerTransform, pinnedProgress, sceneOptionsFor } from './scene.logic';
import { scrambleText, splitStagger, splitTypes, splitUnitFor } from './split-reveal.logic';
import { orientationToTilt, pointerToTilt, tiltRange } from './tilt.logic';
import { inertiaStep, nearestItem, releaseVelocity, trackDistance } from './track.logic';

describe('Intro', () => {
  it('la apertura dura de 3 a 6 s en cine, menos en suave y nada en mínimo', () => {
    expect(introOpeningMs('cine', 4)).toBe(4000);
    expect(introOpeningMs('cine', 1)).toBe(3000);
    expect(introOpeningMs('cine', 20)).toBe(6000);
    expect(introOpeningMs('suave', 5)).toBe(3000);
    expect(introOpeningMs('minimo', 5)).toBe(0);
  });
});

describe('Curtain', () => {
  it('en mínimo es un fundido corto sin escalonado', () => {
    const timings = curtainTimings('minimo', 'bands', 5);
    expect(timings.stagger).toBe(0);
    expect(timings.cover).toBeLessThanOrEqual(300);
  });

  it('las bandas suman su escalonado y suave es más corto', () => {
    const cine = curtainTimings('cine', 'bands', 5);
    const suave = curtainTimings('suave', 'bands', 5);
    expect(cine.cover).toBe(cine.step + cine.stagger * 4);
    expect(suave.cover).toBeLessThan(cine.cover);
    expect(curtainTimings('cine', 'iris').stagger).toBe(0);
  });

  it('retraso de cada banda, en un sentido y en el otro', () => {
    expect([0, 1, 2].map((index) => bandDelay(index, 3, 70))).toEqual([0, 70, 140]);
    expect([0, 1, 2].map((index) => bandDelay(index, 3, 70, true))).toEqual([140, 70, 0]);
  });

  it('el iris llega a la esquina más lejana', () => {
    expect(irisRadius({ x: 0.5, y: 0.5 }, 600, 800)).toBe(500);
    expect(irisRadius({ x: 0, y: 0 }, 300, 400)).toBe(500);
  });

  it('el barrido diagonal va de nada a todo', () => {
    expect(diagonalClip(0)).toBe('polygon(0% 0%, -30% 0%, -60% 100%, 0% 100%)');
    expect(diagonalClip(1)).toBe('polygon(0% 0%, 130% 0%, 100% 100%, 0% 100%)');
  });
});

describe('SplitReveal', () => {
  it('descifra el texto de izquierda a derecha respetando espacios', () => {
    const fixed = () => 0;
    expect(scrambleText('HOLA MUNDO', 0, fixed)).toBe('AAAA AAAAA');
    expect(scrambleText('HOLA MUNDO', 0.5, fixed)).toBe('HOLA AAAAA');
    expect(scrambleText('HOLA MUNDO', 1, fixed)).toBe('HOLA MUNDO');
    expect(scrambleText('ñ€', 0, fixed, '')).toBe('ñ€');
  });

  it('suave no parte por letras', () => {
    expect(splitUnitFor('suave', 'chars')).toBe('words');
    expect(splitUnitFor('cine', 'chars')).toBe('chars');
    expect(splitUnitFor('suave', 'lines')).toBe('lines');
    expect(splitStagger('chars')).toBeLessThan(splitStagger('lines'));
  });

  it('arma el tipo de SplitText', () => {
    expect(splitTypes('chars', false)).toBe('words,chars');
    expect(splitTypes('words', true)).toBe('lines,words');
    expect(splitTypes('lines', false)).toBe('lines');
  });
});

describe('Scene', () => {
  const options = { travel: 200, dolly: 0.4 };

  it('el fondo no se mueve y el primer plano sí', () => {
    expect(layerTransform(0, 0, options)).toEqual({ y: 0, scale: 1 });
    expect(layerTransform(1, 0, options)).toEqual({ y: 100, scale: 1 });
    expect(layerTransform(1, 0.5, options)).toEqual({ y: 0, scale: 1.2 });
    expect(layerTransform(1, 1, options)).toEqual({ y: -100, scale: 1.4 });
    expect(layerTransform(0.5, 1, options)).toEqual({ y: -50, scale: 1.2 });
  });

  it('suave recorre la mitad sin dolly y mínimo no se mueve', () => {
    expect(sceneOptionsFor('cine', options)).toEqual(options);
    expect(sceneOptionsFor('suave', options)).toEqual({ travel: 100, dolly: 0 });
    expect(sceneOptionsFor('minimo', options)).toEqual({ travel: 0, dolly: 0 });
  });

  it('avance de una sección fijada', () => {
    expect(pinnedProgress(100, 2000, 800)).toBe(0);
    expect(pinnedProgress(-600, 2000, 800)).toBe(0.5);
    expect(pinnedProgress(-5000, 2000, 800)).toBe(1);
    expect(pinnedProgress(0, 500, 800)).toBe(1);
  });
});

describe('Rail', () => {
  const tops = [1000, 2000, 3000];

  it('capítulo en curso y avance', () => {
    expect(railPosition(tops, 500, 4000)).toEqual({ active: -1, progress: 0 });
    expect(railPosition(tops, 1000, 4000)).toEqual({ active: 0, progress: 0 });
    expect(railPosition(tops, 2500, 4000)).toEqual({ active: 1, progress: 0.5 });
    expect(railPosition(tops, 9000, 4000)).toEqual({ active: 2, progress: 1 });
    expect(railPosition([], 100, 0)).toEqual({ active: -1, progress: 0 });
  });

  it('en mínimo la barra avanza a saltos', () => {
    expect(steppedProgress(-1, 3)).toBe(0);
    expect(steppedProgress(1, 3)).toBe(0.5);
    expect(steppedProgress(2, 3)).toBe(1);
    expect(steppedProgress(0, 1)).toBe(1);
  });
});

describe('Track', () => {
  it('la inercia se apaga y no depende de los cuadros por segundo', () => {
    let velocity = 2;
    let distance = 0;
    let frames = 0;
    while (velocity !== 0 && frames < 2000) {
      const step = inertiaStep(velocity, 16);
      velocity = step.velocity;
      distance += step.distance;
      frames += 1;
    }
    expect(velocity).toBe(0);
    expect(distance).toBeGreaterThan(300);

    const one = inertiaStep(2, 16);
    const half = inertiaStep(inertiaStep(2, 8).velocity, 8);
    expect(half.velocity).toBeCloseTo(one.velocity, 6);
  });

  it('velocidad al soltar: solo cuentan los últimos 100 ms', () => {
    const samples = [
      { x: 0, time: 0 },
      { x: 100, time: 950 },
      { x: 160, time: 1000 },
    ];
    expect(releaseVelocity(samples, 1000)).toBeCloseTo(1.2);
    expect(releaseVelocity(samples, 5000)).toBe(0);
    expect(releaseVelocity([], 0)).toBe(0);
  });

  it('distancia de la pista fijada y elemento más cercano', () => {
    expect(trackDistance(2400, 1000)).toBe(1400);
    expect(trackDistance(800, 1000)).toBe(0);
    expect(nearestItem([100, 400, 700], 420)).toBe(1);
  });
});

describe('Magnetic y Tilt', () => {
  const box = { left: 100, top: 100, width: 200, height: 50 };

  it('el botón sigue al puntero solo cuando está cerca', () => {
    expect(magneticOffset({ x: 250, y: 125 }, box, 0.3)).toEqual({ x: 15, y: 0 });
    expect(magneticOffset({ x: 320, y: 125 }, box, 0.3)).toEqual({ x: 0, y: 0 });
    expect(magneticOffset({ x: 320, y: 125 }, box, 0.5, 24)).toEqual({ x: 60, y: 0 });
    expect(magneticStrength('cine', 0.3)).toBe(0.3);
    expect(magneticStrength('suave', 0.3)).toBe(0.15);
    expect(magneticStrength('minimo', 0.3)).toBe(0);
  });

  it('inclinación por puntero', () => {
    expect(pointerToTilt(200, 125, box)).toEqual({ x: 0, y: 0 });
    expect(pointerToTilt(300, 150, box)).toEqual({ x: 1, y: 1 });
    expect(pointerToTilt(-999, 125, box).x).toBe(-1);
    expect(pointerToTilt(0, 0, { ...box, width: 0 })).toEqual({ x: 0, y: 0 });
  });

  it('inclinación por giroscopio, relativa a la postura inicial', () => {
    const base = { beta: 40, gamma: 0 };
    expect(orientationToTilt(40, 0, base)).toEqual({ x: 0, y: 0 });
    expect(orientationToTilt(52.5, -12.5, base)).toEqual({ x: -0.5, y: 0.5 });
    expect(orientationToTilt(180, 90, base)).toEqual({ x: 1, y: 1 });
    expect(orientationToTilt(null, 3, base)).toEqual({ x: 0, y: 0 });
    expect(tiltRange('cine', 12)).toBe(12);
    expect(tiltRange('suave', 12)).toBe(6);
    expect(tiltRange('minimo', 12)).toBe(0);
  });
});

describe('ImageTrail', () => {
  it('pool de 12 en cine, 6 en suave y ninguno en mínimo', () => {
    expect(TRAIL_POOL_SIZE).toBe(12);
    expect(trailPoolSize('cine')).toBe(12);
    expect(trailPoolSize('suave')).toBe(6);
    expect(trailPoolSize('minimo')).toBe(0);
  });

  it('suelta una foto cuando el puntero ya se alejó', () => {
    expect(shouldSpawn(undefined, { x: 0, y: 0 }, 90)).toBe(true);
    expect(shouldSpawn({ x: 0, y: 0 }, { x: 50, y: 50 }, 90)).toBe(false);
    expect(shouldSpawn({ x: 0, y: 0 }, { x: 90, y: 0 }, 90)).toBe(true);
  });

  it('el pool se recicla en círculo', () => {
    expect(nextSlot(-1, 12)).toBe(0);
    expect(nextSlot(11, 12)).toBe(0);
    expect(nextSlot(3, 0)).toBe(0);
  });
});

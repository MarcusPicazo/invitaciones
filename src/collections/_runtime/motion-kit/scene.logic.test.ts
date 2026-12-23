import { describe, expect, it } from 'vitest';

import {
  layerDepth,
  layerOffset,
  layerScale,
  progressValue,
  sceneLength,
  sceneScreens,
} from './scene.logic';

describe('scene · tamaño', () => {
  it('dura entre media y ocho pantallas', () => {
    expect(sceneLength(undefined)).toBe(2);
    expect(sceneLength(3)).toBe(3);
    expect(sceneLength(0)).toBe(0.5);
    expect(sceneLength(40)).toBe(8);
    expect(sceneLength(Number.NaN)).toBe(2);
  });

  it('el alto de la sección suma la pantalla que ocupa', () => {
    expect(sceneScreens(2)).toBe(3);
    expect(sceneScreens(0.5)).toBe(1.5);
  });
});

describe('scene · capas', () => {
  it('la profundidad va de 0 a 1', () => {
    expect(layerDepth(undefined)).toBe(0);
    expect(layerDepth(0.4)).toBe(0.4);
    expect(layerDepth(7)).toBe(1);
    expect(layerDepth(-2)).toBe(0);
  });

  it('el fondo no se mueve y el primer plano recorre todo el trayecto', () => {
    expect(layerOffset(0, 0, 24)).toBe(0);
    expect(layerOffset(1, 0, 24)).toBe(-0);
    expect(layerOffset(0, 1, 24)).toBe(12);
    expect(layerOffset(1, 1, 24)).toBe(-12);
  });

  it('a mitad de la escena todas las capas coinciden', () => {
    expect(layerOffset(0.5, 0.2, 24)).toBe(0);
    expect(layerOffset(0.5, 1, 24)).toBe(0);
  });

  it('las capas cercanas se mueven más que las lejanas', () => {
    expect(Math.abs(layerOffset(0.9, 0.8, 24))).toBeGreaterThan(
      Math.abs(layerOffset(0.9, 0.3, 24)),
    );
  });

  it('la cámara acerca más las capas cercanas', () => {
    expect(layerScale(0, 1, 0.2)).toBe(1);
    expect(layerScale(1, 1, 0.2)).toBeCloseTo(1.2);
    expect(layerScale(1, 0.5, 0.2)).toBeCloseTo(1.1);
    expect(layerScale(1, 0, 0.2)).toBe(1);
  });

  it('escribe el avance con cuatro decimales y acotado', () => {
    expect(progressValue(0.123456)).toBe('0.1235');
    expect(progressValue(2)).toBe('1.0000');
    expect(progressValue(-1)).toBe('0.0000');
  });
});

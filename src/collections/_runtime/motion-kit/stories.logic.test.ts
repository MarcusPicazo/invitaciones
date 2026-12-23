import { describe, expect, it } from 'vitest';

import {
  autoAdvances,
  barState,
  clampStory,
  HOLD_MS,
  isHold,
  stepStory,
  storyKey,
  storyProgress,
  tapSide,
} from './stories.logic';

describe('stories · navegación', () => {
  it('avanza y retrocede dentro de las tarjetas', () => {
    expect(stepStory(0, 1, 4)).toEqual({ index: 1, ended: false });
    expect(stepStory(2, -1, 4)).toEqual({ index: 1, ended: false });
  });

  it('en la última avisa que terminó y se queda ahí', () => {
    expect(stepStory(3, 1, 4)).toEqual({ index: 3, ended: true });
  });

  it('en la primera no retrocede', () => {
    expect(stepStory(0, -1, 4)).toEqual({ index: 0, ended: false });
  });

  it('con loop da la vuelta en los dos sentidos', () => {
    expect(stepStory(3, 1, 4, true)).toEqual({ index: 0, ended: false });
    expect(stepStory(0, -1, 4, true)).toEqual({ index: 3, ended: false });
  });

  it('sin tarjetas no hace nada', () => {
    expect(stepStory(0, 1, 0)).toEqual({ index: 0, ended: false });
    expect(clampStory(5, 0)).toBe(0);
  });

  it('acota el índice', () => {
    expect(clampStory(-3, 4)).toBe(0);
    expect(clampStory(9, 4)).toBe(3);
    expect(clampStory(2, 4)).toBe(2);
  });
});

describe('stories · barra y tiempo', () => {
  it('cada segmento sabe si ya pasó, es el actual o falta', () => {
    expect([0, 1, 2, 3].map((bar) => barState(bar, 1))).toEqual([
      'past',
      'current',
      'future',
      'future',
    ]);
  });

  it('el avance de la tarjeta va de 0 a 1', () => {
    expect(storyProgress(0, 5000)).toBe(0);
    expect(storyProgress(2500, 5000)).toBe(0.5);
    expect(storyProgress(9000, 5000)).toBe(1);
    expect(storyProgress(Number.POSITIVE_INFINITY, 5000)).toBe(1);
    expect(storyProgress(100, 0)).toBe(0);
  });

  it('solo avanza sola con tiempo definido y fuera de minimo', () => {
    expect(autoAdvances(5000, true)).toBe(true);
    expect(autoAdvances(5000, false)).toBe(false);
    expect(autoAdvances(undefined, true)).toBe(false);
    expect(autoAdvances(0, true)).toBe(false);
  });
});

describe('stories · gestos y teclado', () => {
  it('mantener presionado no es un toque', () => {
    expect(isHold(80)).toBe(false);
    expect(isHold(HOLD_MS)).toBe(true);
  });

  it('la mitad izquierda retrocede y la derecha avanza', () => {
    expect(tapSide(110, 100, 300)).toBe('previous');
    expect(tapSide(249, 100, 300)).toBe('previous');
    expect(tapSide(250, 100, 300)).toBe('next');
    expect(tapSide(390, 100, 300)).toBe('next');
  });

  it('flechas, espacio, Inicio y Fin', () => {
    expect(storyKey('ArrowRight')).toBe('next');
    expect(storyKey('ArrowLeft')).toBe('previous');
    expect(storyKey(' ')).toBe('toggle');
    expect(storyKey('Home')).toBe('first');
    expect(storyKey('End')).toBe('last');
    expect(storyKey('a')).toBeNull();
  });
});

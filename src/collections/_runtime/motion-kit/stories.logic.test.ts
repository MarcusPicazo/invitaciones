import { describe, expect, it } from 'vitest';

import {
  applyAction,
  clampIndex,
  indexFromScroll,
  keyAction,
  remainingMs,
  segmentState,
  storyProgress,
  tapAction,
} from './stories.logic';

describe('Stories', () => {
  it('avanza y retrocede sin salirse de los extremos', () => {
    expect(applyAction(0, 4, 'next')).toBe(1);
    expect(applyAction(3, 4, 'next')).toBe(3);
    expect(applyAction(0, 4, 'previous')).toBe(0);
    expect(applyAction(2, 4, 'first')).toBe(0);
    expect(applyAction(0, 4, 'last')).toBe(3);
    expect(clampIndex(9, 0)).toBe(0);
  });

  it('el tercio izquierdo regresa y el resto avanza', () => {
    expect(tapAction(10, 390)).toBe('previous');
    expect(tapAction(129, 390)).toBe('previous');
    expect(tapAction(131, 390)).toBe('next');
    expect(tapAction(380, 390)).toBe('next');
    expect(tapAction(0, 0)).toBe('next');
  });

  it('las teclas de navegación', () => {
    expect(keyAction('ArrowRight')).toBe('next');
    expect(keyAction(' ')).toBe('next');
    expect(keyAction('ArrowLeft')).toBe('previous');
    expect(keyAction('Home')).toBe('first');
    expect(keyAction('End')).toBe('last');
    expect(keyAction('a')).toBeNull();
  });

  it('deduce la tarjeta a la vista por el scroll', () => {
    expect(indexFromScroll(0, 390, 4)).toBe(0);
    expect(indexFromScroll(390, 390, 4)).toBe(1);
    expect(indexFromScroll(600, 390, 4)).toBe(2);
    expect(indexFromScroll(99_999, 390, 4)).toBe(3);
    expect(indexFromScroll(100, 0, 4)).toBe(0);
  });

  it('estado de cada tramo de la barra', () => {
    expect([0, 1, 2, 3].map((segment) => segmentState(segment, 1))).toEqual([
      'done',
      'active',
      'ahead',
      'ahead',
    ]);
  });

  it('avance total de la historia', () => {
    expect(storyProgress(0, 4, 0)).toBe(0);
    expect(storyProgress(1, 4, 0.5)).toBeCloseTo(0.375);
    expect(storyProgress(3, 4)).toBe(1);
    expect(storyProgress(0, 0)).toBe(0);
  });

  it('tiempo que le queda a la tarjeta después de una pausa', () => {
    expect(remainingMs(5000, 1200)).toBe(3800);
    expect(remainingMs(5000, 9000)).toBe(0);
  });
});

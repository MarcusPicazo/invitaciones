import { describe, expect, it } from 'vitest';

import {
  BASE_STATE,
  DEFAULT_SAFE,
  pickChapter,
  resolveState,
  safeArea,
  stateFor,
  stateVars,
} from './persistent.logic';

describe('persistent · estados', () => {
  it('lo que falta se hereda del estado base', () => {
    expect(resolveState(undefined)).toEqual({ ...BASE_STATE, color: undefined, clip: undefined });
    expect(resolveState({ x: 20, rotate: 45 })).toMatchObject({
      x: 20,
      y: 50,
      rotate: 45,
      scale: 1,
      opacity: 1,
    });
  });

  it('el centro nunca sale de la zona segura', () => {
    const state = resolveState({ x: 0, y: 100 });
    expect(state.x).toBe(DEFAULT_SAFE.left);
    expect(state.y).toBe(100 - DEFAULT_SAFE.bottom);
    expect(resolveState({ x: 100, y: 0 })).toMatchObject({
      x: 100 - DEFAULT_SAFE.right,
      y: DEFAULT_SAFE.top,
    });
  });

  it('acota escala y opacidad y descarta valores rotos', () => {
    expect(resolveState({ scale: -3, opacity: 4, x: Number.NaN })).toMatchObject({
      scale: 0,
      opacity: 1,
      x: 50,
    });
  });

  it('la zona segura se puede ajustar, con tope', () => {
    expect(safeArea({ bottom: 30 })).toEqual({ ...DEFAULT_SAFE, bottom: 30 });
    expect(safeArea({ top: 90 }).top).toBe(45);
    expect(resolveState({ y: 99 }, safeArea({ bottom: 30 })).y).toBe(70);
  });

  it('escribe las variables CSS, y color y forma solo si existen', () => {
    const vars = stateVars(resolveState({ x: 30, color: '#f00' }));
    expect(vars['--mk-ps-x']).toBe(30);
    expect(vars['--mk-ps-color']).toBe('#f00');
    expect('--mk-ps-clip' in vars).toBe(false);
  });
});

describe('persistent · capítulo activo', () => {
  const order = ['intro', 'story', 'place', 'rsvp'];

  it('manda el capítulo que cruza la línea de lectura', () => {
    expect(pickChapter(order, new Set(['story']), 'intro')).toBe('story');
  });

  it('si cruzan dos, manda el que está entrando (el último)', () => {
    expect(pickChapter(order, new Set(['story', 'place']), 'story')).toBe('place');
  });

  it('en un hueco sigue el que estaba', () => {
    expect(pickChapter(order, new Set(), 'place')).toBe('place');
    expect(pickChapter(order, new Set(), undefined)).toBeUndefined();
  });

  it('un capítulo sin estado declarado no cambia nada', () => {
    const states = { intro: {}, place: {} };
    expect(stateFor(states, 'place', 'intro')).toBe('place');
    expect(stateFor(states, 'story', 'intro')).toBe('intro');
    expect(stateFor(states, undefined, undefined)).toBe('intro');
    expect(stateFor({}, 'x', undefined)).toBeUndefined();
  });
});

import { describe, expect, it } from 'vitest';

import {
  canTapSkip,
  nextPhase,
  OPENING_DEFAULT,
  openingProgress,
  openingSeconds,
  TAP_SKIP_GUARD_MS,
  trapIndex,
} from './intro.logic';

describe('intro · duración de la apertura', () => {
  it('en cine respeta lo pedido dentro de 3 a 6 segundos', () => {
    expect(openingSeconds('cine', 4.5)).toBe(4.5);
    expect(openingSeconds('cine', 1)).toBe(3);
    expect(openingSeconds('cine', 20)).toBe(6);
    expect(openingSeconds('cine')).toBe(OPENING_DEFAULT);
    expect(openingSeconds('cine', Number.NaN)).toBe(OPENING_DEFAULT);
  });

  it('en suave es más corta y en minimo no existe', () => {
    expect(openingSeconds('suave', 4)).toBeCloseTo(2.6);
    expect(openingSeconds('suave', 4)).toBeLessThan(openingSeconds('cine', 4));
    expect(openingSeconds('minimo', 4)).toBe(0);
  });
});

describe('intro · fases', () => {
  it('llegada → apertura → pieza', () => {
    expect(nextPhase('gate', 'enter', 'cine')).toBe('opening');
    expect(nextPhase('opening', 'finish', 'cine')).toBe('done');
    expect(nextPhase('opening', 'skip', 'suave')).toBe('done');
  });

  it('en minimo se entra directo, sin apertura, y no hay repetición', () => {
    expect(nextPhase('gate', 'enter', 'minimo')).toBe('done');
    expect(nextPhase('done', 'replay', 'minimo')).toBe('done');
  });

  it('la apertura solo se repite cuando ya terminó', () => {
    expect(nextPhase('done', 'replay', 'cine')).toBe('opening');
    expect(nextPhase('gate', 'replay', 'cine')).toBe('gate');
    expect(nextPhase('opening', 'replay', 'cine')).toBe('opening');
  });

  it('ignora acciones fuera de lugar', () => {
    expect(nextPhase('done', 'enter', 'cine')).toBe('done');
    expect(nextPhase('gate', 'skip', 'cine')).toBe('gate');
    expect(nextPhase('done', 'finish', 'cine')).toBe('done');
  });
});

describe('intro · avance y salto', () => {
  it('el avance va de 0 a 1 y no se pasa', () => {
    expect(openingProgress(0, 4)).toBe(0);
    expect(openingProgress(2000, 4)).toBe(0.5);
    expect(openingProgress(9000, 4)).toBe(1);
    expect(openingProgress(10, 0)).toBe(1);
  });

  it('un toque no salta la apertura en sus primeros instantes', () => {
    expect(canTapSkip(0)).toBe(false);
    expect(canTapSkip(TAP_SKIP_GUARD_MS - 1)).toBe(false);
    expect(canTapSkip(TAP_SKIP_GUARD_MS)).toBe(true);
  });

  it('el foco da la vuelta dentro de la superposición', () => {
    expect(trapIndex(0, 2, false)).toBe(1);
    expect(trapIndex(1, 2, false)).toBe(0);
    expect(trapIndex(0, 2, true)).toBe(1);
    expect(trapIndex(-1, 3, false)).toBe(0);
    expect(trapIndex(-1, 3, true)).toBe(2);
    expect(trapIndex(0, 0, false)).toBe(-1);
  });
});

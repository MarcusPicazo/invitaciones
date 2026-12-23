import { describe, expect, it } from 'vitest';

import {
  advanceHold,
  CONFIRM_CUES,
  CONFIRM_VARIANTS,
  HOLD_MS,
  HOLD_REWIND,
  holdComplete,
  TEAR_THRESHOLD,
  tearOutcome,
  tearProgress,
} from './confirm.logic';
import { CUE_NAMES } from './cues.logic';

describe('mantener presionado', () => {
  it('se completa al mantener alrededor de 1.4 segundos', () => {
    let progress = 0;
    let elapsed = 0;
    while (!holdComplete(progress)) {
      progress = advanceHold(progress, 16, true);
      elapsed += 16;
    }
    expect(elapsed).toBeGreaterThanOrEqual(HOLD_MS);
    expect(elapsed).toBeLessThan(HOLD_MS + 32);
  });

  it('soltar antes lo regresa, más rápido de lo que subió', () => {
    const half = advanceHold(0, HOLD_MS / 2, true);
    expect(half).toBeCloseTo(0.5);
    expect(holdComplete(half)).toBe(false);
    const after = advanceHold(half, 100, false);
    expect(after).toBeCloseTo(0.5 - (100 / HOLD_MS) * HOLD_REWIND);
    expect(advanceHold(half, HOLD_MS, false)).toBe(0);
  });

  it('volver a presionar retoma desde donde iba', () => {
    let progress = advanceHold(0, 700, true);
    progress = advanceHold(progress, 100, false);
    const resumed = advanceHold(progress, 100, true);
    expect(resumed).toBeGreaterThan(progress);
    expect(resumed).toBeLessThan(0.5);
  });

  it('nunca sale de 0–1 y acepta otra duración', () => {
    expect(advanceHold(0.9, 5000, true)).toBe(1);
    expect(advanceHold(0.1, 5000, false)).toBe(0);
    expect(advanceHold(0, -50, true)).toBe(0);
    expect(advanceHold(0, 500, true, 1000)).toBeCloseTo(0.5);
    expect(holdComplete(1)).toBe(true);
  });
});

describe('boleto que se rasga', () => {
  it('avanza al tirar del talón hacia afuera', () => {
    expect(tearProgress(0, 0, 300)).toBe(0);
    expect(tearProgress(45, 0, 300)).toBeCloseTo(0.5);
    expect(tearProgress(90, 0, 300)).toBe(1);
    expect(tearProgress(500, 0, 300)).toBe(1);
  });

  it('tirar hacia el cuerpo del boleto no rasga; en vertical cuenta la mitad', () => {
    expect(tearProgress(-80, 0, 300)).toBe(0);
    expect(tearProgress(0, 90, 300)).toBeCloseTo(0.5);
    expect(tearProgress(0, -90, 300)).toBeCloseTo(0.5);
  });

  it('no falla sin ancho', () => {
    expect(tearProgress(50, 0, 0)).toBe(0);
  });

  it('al soltar, se rasga solo si pasó el umbral', () => {
    expect(tearOutcome(TEAR_THRESHOLD - 0.01)).toBe('back');
    expect(tearOutcome(TEAR_THRESHOLD)).toBe('tear');
    expect(tearOutcome(0.2, 0.1)).toBe('tear');
  });
});

describe('cues de los rituales', () => {
  it('cada ritual tiene un cue final que existe', () => {
    for (const variant of CONFIRM_VARIANTS) {
      const cue = CONFIRM_CUES[variant];
      expect(CUE_NAMES).toContain(cue.done);
      if (cue.start) expect(CUE_NAMES).toContain(cue.start);
      expect(cue.doneDelayMs).toBeGreaterThanOrEqual(0);
    }
    expect(CONFIRM_CUES.stamp.done).toBe('stamp');
  });
});

import { describe, expect, it } from 'vitest';

import {
  BASE_DURATION,
  clamp,
  cubicBezier,
  damp,
  durationFor,
  durationMs,
  EASE_FUNCTIONS,
  EASINGS,
  lerp,
} from './easings';

describe('easings', () => {
  it('los presets son los de la casa', () => {
    expect(EASINGS.expo).toBe('cubic-bezier(0.16,1,0.3,1)');
    expect(EASINGS.quint).toBe('cubic-bezier(0.83,0,0.17,1)');
    expect(EASINGS.riot).toBe('cubic-bezier(0.75,0,0,1)');
    expect(BASE_DURATION).toBe(0.6);
  });

  it('acorta las duraciones por nivel', () => {
    expect(durationFor('cine')).toBe(0.6);
    expect(durationFor('suave')).toBe(0.36);
    expect(durationFor('minimo')).toBe(0.21);
    expect(durationFor('cine', 2)).toBe(2);
    expect(durationFor('suave', 2)).toBe(1.2);
  });

  it('en mínimo ningún fundido pasa de 0.3 s', () => {
    expect(durationFor('minimo', 10)).toBe(0.3);
    expect(durationMs('minimo', 10)).toBe(300);
    expect(durationFor('cine', -1)).toBe(0);
  });

  it('las curvas empiezan en 0, terminan en 1 y no retroceden', () => {
    for (const ease of Object.values(EASE_FUNCTIONS)) {
      expect(ease(0)).toBe(0);
      expect(ease(1)).toBe(1);
      let previous = 0;
      for (let step = 1; step <= 20; step += 1) {
        const value = ease(step / 20);
        expect(value).toBeGreaterThanOrEqual(previous - 1e-6);
        previous = value;
      }
    }
  });

  it('expo llega rápido y quint es simétrica', () => {
    expect(EASE_FUNCTIONS.expo(0.25)).toBeGreaterThan(0.7);
    expect(EASE_FUNCTIONS.quint(0.5)).toBeCloseTo(0.5, 2);
    expect(cubicBezier(0, 0, 1, 1)(0.3)).toBeCloseTo(0.3, 3);
  });

  it('clamp, lerp y damp', () => {
    expect(clamp(2)).toBe(1);
    expect(clamp(-3, -1, 1)).toBe(-1);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
    // Dos cuadros de 8 ms avanzan lo mismo que uno de 16 ms.
    const one = damp(0, 100, 6, 16);
    const two = damp(damp(0, 100, 6, 8), 100, 6, 8);
    expect(two).toBeCloseTo(one, 6);
  });
});

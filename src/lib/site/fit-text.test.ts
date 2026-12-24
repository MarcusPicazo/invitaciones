import { describe, expect, it } from 'vitest';

import { estimateEm, headlineEm } from './fit-text';

describe('ancho estimado del titular', () => {
  it('se parece a lo medido en las capturas', () => {
    expect(estimateEm('Opening')).toBeCloseTo(3.07, 1);
    expect(estimateEm('Créditos')).toBeCloseTo(3.05, 1);
    expect(estimateEm('iniciales.', { italic: true, tracking: -0.045 })).toBeCloseTo(2.7, 1);
  });

  it('una cursiva ocupa menos que la misma palabra recta', () => {
    expect(estimateEm('credits.', { italic: true })).toBeLessThan(estimateEm('credits.'));
  });

  it('el titular toma la palabra más ancha, con aire', () => {
    expect(headlineEm('Opening', 'credits.')).toBeGreaterThan(estimateEm('Opening'));
    expect(headlineEm('a', 'b')).toBeGreaterThan(0.5);
  });
});

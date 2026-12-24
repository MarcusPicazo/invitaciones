import { describe, expect, it } from 'vitest';

import { brushEdge, brushMask } from './brush';
import { greetingName } from './messages';

const xs = (progress: number) => brushEdge(progress).map((point) => Number.parseFloat(point));

describe('saludo de la carta', () => {
  it('quita el artículo inicial en inglés y respeta el nombre en español', () => {
    expect(greetingName('The Harlows', 'en')).toBe('Harlows');
    expect(greetingName(' Olivia ', 'en')).toBe('Olivia');
    expect(greetingName('Theo', 'en')).toBe('Theo');
    expect(greetingName('The Harlows', 'es')).toBe('The Harlows');
  });
});

describe('pincelada de Velo', () => {
  it('no pinta nada al empezar y lo tapa todo al terminar', () => {
    expect(Math.max(...xs(0))).toBeLessThanOrEqual(0);
    expect(Math.min(...xs(1))).toBeGreaterThanOrEqual(100);
  });

  it('avanza de izquierda a derecha con el borde despeinado', () => {
    const half = xs(0.5);
    expect(new Set(half).size).toBeGreaterThan(half.length / 2);
    xs(0.2).forEach((x, index) => expect(x).toBeLessThan(half[index] ?? 0));
  });

  it('tapa por la izquierda y destapa hacia la derecha', () => {
    const size = { width: 390, height: 844 };
    const mask = brushMask as (
      progress: number,
      stage: 'cover' | 'uncover',
      size: object,
    ) => string;
    expect(mask(0.5, 'cover', size)).toMatch(/^polygon\(0% 0%, .+, 0% 100%\)$/);
    expect(mask(0.5, 'uncover', size)).toMatch(/^polygon\(.+, 100% 100%, 100% 0%\)$/);
  });
});

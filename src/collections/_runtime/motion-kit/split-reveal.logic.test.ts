import { describe, expect, it } from 'vitest';

import {
  hasEntered,
  pieceDuration,
  SCRAMBLE_CHARSET,
  scrambleFrame,
  scrambleGlyph,
  scrambleState,
  splitTypes,
  staggerEach,
} from './split-reveal.logic';

describe('split-reveal · tipos de partición', () => {
  it('las letras siempre van dentro de palabras', () => {
    expect(splitTypes('chars', false)).toBe('words,chars');
    expect(splitTypes('words', false)).toBe('words');
    expect(splitTypes('lines', false)).toBe('lines');
  });

  it('la máscara necesita líneas', () => {
    expect(splitTypes('chars', true)).toBe('lines,words,chars');
    expect(splitTypes('words', true)).toBe('lines,words');
    expect(splitTypes('lines', true)).toBe('lines');
  });
});

describe('split-reveal · ritmo', () => {
  it('una sola pieza no se escalona', () => {
    expect(staggerEach(1, 'chars', 'cine')).toBe(0);
  });

  it('los textos largos no tardan más: el escalonado total tiene tope', () => {
    const short = staggerEach(10, 'chars', 'cine');
    const long = staggerEach(200, 'chars', 'cine');
    expect(short).toBe(0.028);
    expect(long).toBeLessThan(short);
    expect(long * 199).toBeLessThanOrEqual(0.91);
  });

  it('suave es más corto que cine y minimo es un fundido', () => {
    expect(staggerEach(10, 'words', 'suave')).toBeLessThan(staggerEach(10, 'words', 'cine'));
    expect(pieceDuration('lines', 'suave')).toBeLessThan(pieceDuration('lines', 'cine'));
    expect(pieceDuration('chars', 'minimo')).toBe(0.3);
    expect(pieceDuration('chars', 'cine', 2)).toBe(2);
  });
});

describe('split-reveal · scramble', () => {
  it('cada letra pasa de oculta a revuelta a asentada', () => {
    expect(scrambleState(0, 5, 0)).toBe('hidden');
    expect(scrambleState(0, 5, 0.1)).toBe('scrambling');
    expect(scrambleState(0, 5, 0.5)).toBe('settled');
    expect(scrambleState(4, 5, 0.5)).toBe('hidden');
    expect(scrambleState(4, 5, 0.8)).toBe('scrambling');
    expect(scrambleState(4, 5, 1)).toBe('settled');
  });

  it('las letras se asientan de izquierda a derecha', () => {
    const order = ['hidden', 'scrambling', 'settled'];
    for (const progress of [0.2, 0.4, 0.6, 0.8]) {
      const ranks = [0, 1, 2, 3, 4].map((index) =>
        order.indexOf(scrambleState(index, 5, progress)),
      );
      expect(ranks).toEqual([...ranks].sort((a, b) => b - a));
    }
  });

  it('los signos son deterministas y salen del juego dado', () => {
    expect(scrambleGlyph(3, 12)).toBe(scrambleGlyph(3, 12));
    expect(SCRAMBLE_CHARSET).toContain(scrambleGlyph(3, 12));
    expect('xyz').toContain(scrambleGlyph(7, 99, 'xyz'));
    expect(scrambleGlyph(0, 0, '')).toBe('');
    const seen = new Set(Array.from({ length: 60 }, (_, frame) => scrambleGlyph(0, frame)));
    expect(seen.size).toBeGreaterThan(8);
  });

  it('el cuadro final es el texto original y el inicial está oculto', () => {
    const chars = Array.from('Ana');
    expect(scrambleFrame(chars, 1, 5)).toEqual(chars);
    expect(scrambleFrame(chars, 0, 5)).toEqual([null, null, null]);
    const middle = scrambleFrame(chars, 0.5, 5);
    expect(middle[0]).toBe('A');
    expect(middle[2]).toBeNull();
  });
});

describe('split-reveal · entrada al viewport', () => {
  it('entra al pasar el umbral', () => {
    expect(hasEntered(0.3, 0.25, 40, 800)).toBe(true);
    expect(hasEntered(0.1, 0.25, 40, 800)).toBe(false);
  });

  it('un bloque más alto que la pantalla entra con media pantalla visible', () => {
    expect(hasEntered(0.1, 0.25, 420, 800)).toBe(true);
    expect(hasEntered(0.1, 0.25, 420, 0)).toBe(false);
  });
});

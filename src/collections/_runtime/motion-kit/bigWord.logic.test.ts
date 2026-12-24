import { describe, expect, it } from 'vitest';

import {
  bigWordEm,
  estimateEm,
  flourishScale,
  pieceCount,
  revealStagger,
  splitPieces,
  weightValue,
} from './bigWord.logic';

describe('bigWord · ancho aproximado', () => {
  it('las letras anchas pesan más que las angostas', () => {
    expect(estimateEm('mmm')).toBeGreaterThan(estimateEm('aaa'));
    expect(estimateEm('aaa')).toBeGreaterThan(estimateEm('iii'));
    expect(estimateEm('AAA')).toBeGreaterThan(estimateEm('aaa'));
  });

  it('la cursiva es más angosta y el espaciado suma por letra', () => {
    expect(estimateEm('quiero', { italic: true })).toBeLessThan(estimateEm('quiero'));
    expect(estimateEm('abcd', { tracking: -0.05 })).toBeCloseTo(estimateEm('abcd') - 0.2);
    expect(estimateEm('abcd', { ratio: 1.2 })).toBeCloseTo(estimateEm('abcd') * 1.2);
  });

  it('nunca devuelve un ancho nulo', () => {
    expect(estimateEm('')).toBe(0.5);
    expect(estimateEm('.', { tracking: -2 })).toBe(0.5);
  });

  it('reserva el renglón más ancho, o la suma si el remate va en línea', () => {
    const word = estimateEm('Sábado');
    const tail = estimateEm('catorce de marzo', { italic: true });
    expect(bigWordEm('Sábado', undefined)).toBeCloseTo(word * 1.06, 2);
    // Debajo, el remate va al 42 % del tamaño: casi nunca es el renglón más ancho.
    expect(bigWordEm('Sábado', 'catorce de marzo')).toBeCloseTo(
      Math.max(word, tail * 0.42) * 1.06,
      2,
    );
    expect(bigWordEm('Sábado', 'catorce de marzo', { flourishSize: 1 })).toBeCloseTo(
      Math.max(word, tail) * 1.06,
      2,
    );
    expect(bigWordEm('Sí', 'quiero', { inline: true })).toBeGreaterThan(bigWordEm('Sí', 'quiero'));
    expect(flourishScale(undefined)).toBe(0.42);
    expect(flourishScale(undefined, true)).toBe(1);
    expect(flourishScale(9)).toBe(1);
  });
});

describe('bigWord · piezas', () => {
  it('parte por letras sin perder espacios ni acentos', () => {
    const pieces = splitPieces('Sí o no', 'chars');
    expect(pieces.map((piece) => piece.text).join('')).toBe('Sí o no');
    expect(pieces.filter((piece) => piece.space)).toHaveLength(2);
    expect(pieceCount(pieces)).toBe(5);
    expect(pieces.find((piece) => piece.text === 'í')?.index).toBe(1);
  });

  it('una letra con acento compuesto es una sola pieza', () => {
    expect(splitPieces('e\u0301a', 'chars')).toHaveLength(2);
  });

  it('parte por palabras', () => {
    const pieces = splitPieces('Nos casamos ya', 'words');
    expect(pieces.filter((piece) => !piece.space).map((piece) => piece.text)).toEqual([
      'Nos',
      'casamos',
      'ya',
    ]);
    expect(pieces.filter((piece) => !piece.space).map((piece) => piece.index)).toEqual([0, 1, 2]);
  });

  it('`none` deja el renglón entero y `start` continúa la cuenta', () => {
    expect(splitPieces('Hola', 'none', 4)).toEqual([{ text: 'Hola', space: false, index: 4 }]);
    expect(splitPieces('ab', 'chars', 3).map((piece) => piece.index)).toEqual([3, 4]);
    expect(splitPieces('', 'none')).toEqual([]);
  });
});

describe('bigWord · ritmo y peso', () => {
  it('escalona sin pasar de 700 ms en total', () => {
    expect(revealStagger(1, 'chars')).toBe(0);
    expect(revealStagger(4, 'chars')).toBe(55);
    expect(revealStagger(3, 'words')).toBe(110);
    expect(revealStagger(30, 'chars') * 29).toBeLessThanOrEqual(710);
    expect(revealStagger(8, 'none')).toBe(0);
  });

  it('acota el peso', () => {
    expect(weightValue(undefined, 300)).toBe(300);
    expect(weightValue(5000, 300)).toBe(1000);
    expect(weightValue(0, 300)).toBe(1);
    expect(weightValue(Number.NaN, 700)).toBe(700);
  });
});

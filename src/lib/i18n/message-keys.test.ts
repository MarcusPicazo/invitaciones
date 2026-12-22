import { describe, expect, it } from 'vitest';

import {
  compareMessages,
  extractPlaceholders,
  flattenMessageKeys,
  isParityClean,
} from './message-keys';

describe('flattenMessageKeys', () => {
  it('lista claves anidadas con puntos', () => {
    expect(flattenMessageKeys({ a: 'x', b: { c: 'y', d: { e: 'z' } } })).toEqual([
      'a',
      'b.c',
      'b.d.e',
    ]);
  });
});

describe('extractPlaceholders', () => {
  it('encuentra variables, plurales y etiquetas', () => {
    expect(
      extractPlaceholders('Hola {name}, tienes {count, plural, one {# pase} other {# pases}}'),
    ).toEqual(['{count}', '{name}']);
    expect(extractPlaceholders('Lo <em>esencial</em>')).toEqual(['<em>']);
  });

  it('ignora las variables dentro de las ramas de un plural', () => {
    expect(extractPlaceholders('{n, plural, one {un {x}} other {varios}}')).toEqual(['{n}']);
  });
});

describe('compareMessages', () => {
  it('no reporta nada cuando los idiomas coinciden', () => {
    const report = compareMessages({ a: 'Hola {name}' }, { a: 'Hello {name}' });
    expect(isParityClean(report)).toBe(true);
  });

  it('reporta claves faltantes, sobrantes, vacías y variables distintas', () => {
    const report = compareMessages(
      { a: 'Hola {name}', b: 'Adiós', c: 'x' },
      { a: 'Hello {nombre}', c: ' ', d: 'extra' },
    );
    expect(report.missing).toEqual(['b']);
    expect(report.extra).toEqual(['d']);
    expect(report.empty).toEqual(['c']);
    expect(report.mismatchedPlaceholders).toEqual(['a']);
    expect(isParityClean(report)).toBe(false);
  });
});

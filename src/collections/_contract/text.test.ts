import { describe, expect, it } from 'vitest';

import { createTranslator, MissingMessageError, pickText } from './text';

describe('pickText', () => {
  it('usa el idioma pedido', () => {
    expect(pickText({ es: 'Hola', en: 'Hello' }, 'en', 'es')).toBe('Hello');
  });

  it('cae al idioma principal si falta la traducción', () => {
    expect(pickText({ es: 'Hola' }, 'en', 'es')).toBe('Hola');
    expect(pickText({ es: 'Hola', en: '   ' }, 'en', 'es')).toBe('Hola');
  });

  it('usa cualquier idioma disponible antes que quedar vacío', () => {
    expect(pickText({ en: 'Hello' }, 'es', 'es')).toBe('Hello');
  });

  it('devuelve cadena vacía si no hay texto', () => {
    expect(pickText(undefined, 'es', 'es')).toBe('');
    expect(pickText({}, 'es', 'es')).toBe('');
  });
});

describe('createTranslator', () => {
  const messages = {
    hero: { greeting: 'Hola, {name}' },
    seats: { one: '{count} lugar para {name}', other: '{count} lugares para {name}' },
    plain: 'Sin variables',
  };

  it('lee claves anidadas y reemplaza variables', () => {
    const t = createTranslator(messages, 'es');
    expect(t('hero.greeting', { name: 'Ana' })).toBe('Hola, Ana');
    expect(t('plain')).toBe('Sin variables');
  });

  it('deja intacta una variable que no se envió', () => {
    const t = createTranslator(messages, 'es');
    expect(t('hero.greeting')).toBe('Hola, {name}');
  });

  it('elige la forma plural correcta', () => {
    const t = createTranslator(messages, 'es');
    expect(t.plural('seats', 1, { name: 'Ana' })).toBe('1 lugar para Ana');
    expect(t.plural('seats', 4, { name: 'Ana' })).toBe('4 lugares para Ana');
  });

  it('avisa cuando falta una clave', () => {
    const t = createTranslator(messages, 'en');
    expect(t.has('hero.greeting')).toBe(true);
    expect(t.has('hero.nope')).toBe(false);
    expect(() => t('hero.nope')).toThrow(MissingMessageError);
    expect(() => t.plural('plain', 2)).toThrow(MissingMessageError);
  });
});

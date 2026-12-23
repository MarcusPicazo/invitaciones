import { describe, expect, it } from 'vitest';

import { reuse } from './reuse';

describe('reuse', () => {
  const prev = {
    title: { es: 'Sofía & Mateo' },
    venues: [
      { id: 'a', name: 'Capilla' },
      { id: 'b', name: 'Hacienda' },
    ],
    rsvp: { enabled: true },
  };

  it('si nada cambió devuelve el objeto anterior', () => {
    expect(reuse(prev, structuredClone(prev))).toBe(prev);
  });

  it('solo renueva lo que cambió y lo que lo contiene', () => {
    const incoming = structuredClone(prev);
    incoming.venues[1] = { id: 'b', name: 'Hacienda Tres Brumas' };
    const next = reuse(prev, incoming);
    expect(next).toEqual(incoming);
    expect(next).not.toBe(prev);
    expect(next.title).toBe(prev.title);
    expect(next.rsvp).toBe(prev.rsvp);
    expect(next.venues).not.toBe(prev.venues);
    expect(next.venues[0]).toBe(prev.venues[0]);
    expect(next.venues[1]).not.toBe(prev.venues[1]);
  });

  it('nota claves que aparecen o desaparecen y listas que cambian de largo', () => {
    expect(reuse(prev, { ...structuredClone(prev), place: { es: 'Valle' } })).not.toBe(prev);
    const { rsvp: _rsvp, ...without } = structuredClone(prev);
    expect(reuse(prev, without)).toEqual(without);
    const shorter = { ...structuredClone(prev), venues: [prev.venues[0]] };
    expect(reuse(prev, shorter).venues).toHaveLength(1);
    expect(reuse({ a: undefined }, { b: undefined })).toEqual({ b: undefined });
  });

  it('sin versión anterior, o con tipos distintos, devuelve la nueva', () => {
    const next = { a: 1 };
    expect(reuse(undefined, next)).toBe(next);
    expect(reuse(null, next)).toBe(next);
    expect(reuse([1], next)).toBe(next);
    expect(reuse('a', 'b')).toBe('b');
  });
});

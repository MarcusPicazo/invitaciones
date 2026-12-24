import { describe, expect, it } from 'vitest';

import { eventDataSchema, parseEventData, TRAVEL_KINDS } from './schema';

/** Lo mínimo que guarda un evento: sin la sección de viaje. */
const base = {
  type: 'wedding',
  title: { es: 'Ana & Leo' },
  date: '2027-03-06',
  time: '17:00',
  timeZone: 'America/Mexico_City',
  locales: ['es'],
  primaryLocale: 'es',
  country: 'MX',
  protagonists: [{ name: 'Ana' }, { name: 'Leo' }],
} as const;

describe('sections.travel (viaje, para eventos de destino)', () => {
  it('un evento guardado sin la sección sigue siendo válido y llega apagada y vacía', () => {
    const data = parseEventData(base);
    expect(data.sections.travel).toEqual({ enabled: false, items: [] });
  });

  it('un evento que ya traía otras secciones no necesita declararla', () => {
    const data = parseEventData({ ...base, sections: { lodging: { enabled: true } } });
    expect(data.sections.lodging.enabled).toBe(true);
    expect(data.sections.travel.enabled).toBe(false);
  });

  it('admite vuelos, traslados, clima y qué llevar, con textos por idioma', () => {
    const data = parseEventData({
      ...base,
      sections: {
        travel: {
          enabled: true,
          intro: { es: 'Así se llega', en: 'How to get here' },
          items: [
            { kind: 'flight', text: { es: 'Vuela a la costa' }, url: 'https://example.com/vuelos' },
            { kind: 'transfer', title: { es: 'Traslados' } },
            { kind: 'weather', text: { es: 'Cálido' } },
            { kind: 'packing', list: [{ es: 'Sombrero', en: 'Hat' }, { es: 'Sandalias' }] },
          ],
        },
      },
    });
    expect(data.sections.travel.items.map((item) => item.kind)).toEqual([
      'flight',
      'transfer',
      'weather',
      'packing',
    ]);
    // `list` llega siempre como arreglo, aunque no se capture.
    expect(data.sections.travel.items[0]?.list).toEqual([]);
    expect(data.sections.travel.items[3]?.list).toHaveLength(2);
  });

  it('rechaza tipos desconocidos, enlaces que no son http(s) y listas demasiado largas', () => {
    const withItem = (item: unknown) =>
      eventDataSchema.safeParse({ ...base, sections: { travel: { items: [item] } } }).success;
    expect(withItem({ kind: 'boat' })).toBe(false);
    expect(withItem({ kind: 'flight', url: 'javascript:alert(1)' })).toBe(false);
    expect(
      withItem({ kind: 'packing', list: Array.from({ length: 13 }, () => ({ es: 'x' })) }),
    ).toBe(false);
    for (const kind of TRAVEL_KINDS) expect(withItem({ kind })).toBe(true);
  });
});

describe('graduation y sections.voices (graduaciones)', () => {
  it('son opcionales: un evento sin ellos sigue siendo válido', () => {
    const data = eventDataSchema.parse(base);
    expect(data.graduation).toEqual({});
    expect(data.sections.voices).toEqual({ enabled: false, items: [] });
  });

  it('guarda escuela, título, tratamiento, generación y las voces de la familia', () => {
    const data = eventDataSchema.parse({
      ...base,
      type: 'graduation',
      graduation: {
        school: 'Instituto Sierra Clara',
        degree: { es: 'Licenciatura en Arquitectura' },
        honorific: { es: 'Arq.' },
        classYear: 2027,
        startYear: 2022,
      },
      sections: {
        voices: {
          enabled: true,
          items: [{ name: 'Abuela Carmen', role: { es: 'Abuela' }, text: { es: 'Lo lograste.' } }],
        },
      },
    });
    expect(data.graduation.school).toBe('Instituto Sierra Clara');
    expect(data.graduation.classYear).toBe(2027);
    expect(data.sections.voices.items).toHaveLength(1);
  });

  it('rechaza años imposibles y voces sin nombre', () => {
    const ok = (extra: object) => eventDataSchema.safeParse({ ...base, ...extra }).success;
    expect(ok({ graduation: { classYear: 1492 } })).toBe(false);
    expect(ok({ graduation: { classYear: 2027.5 } })).toBe(false);
    expect(ok({ sections: { voices: { items: [{ name: '', text: { es: 'x' } }] } } })).toBe(false);
  });
});

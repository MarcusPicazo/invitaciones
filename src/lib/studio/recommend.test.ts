import { describe, expect, it } from 'vitest';

import { EVENT_TYPES } from '@/collections/_contract/schema';
import type { MediaSlot } from '@/collections/_contract/types';

import {
  availableEventTypes,
  colorCloseness,
  GUIDE_COLORS,
  hueDistance,
  paletteAccent,
  paletteLight,
  parseGuideAnswers,
  pickPalette,
  recommend,
  type RecommendManifest,
} from './recommend';

const slot = (id: string, kind: MediaSlot['kind']): MediaSlot => ({
  id,
  piece: 'site',
  section: 'hero',
  kind,
  requirement: kind === 'none' ? 'none' : 'optional',
  label: { es: id, en: id },
});

const make = (
  slug: string,
  partial: Partial<RecommendManifest> & Pick<RecommendManifest, 'eventTypes' | 'style'>,
): RecommendManifest => ({
  slug,
  tone: 'light',
  mediaSlots: [slot('cover', 'image')],
  palettes: [],
  libraryPalettes: ['marfil-champana'],
  defaultPalette: partial.libraryPalettes?.[0] ?? partial.palettes?.[0]?.id ?? 'marfil-champana',
  ...partial,
});

/** Las dos colecciones de hoy, con lo que `recommend` lee de sus manifiestos. */
const sunset = make('sol', {
  eventTypes: ['wedding'],
  style: ['editorial', 'nocturna'],
  tone: 'dark',
  mediaSlots: [slot('opening', 'none'), slot('hero', 'none')],
  palettes: [
    {
      id: 'atardecer',
      name: { es: 'Atardecer', en: 'Sunset' },
      swatches: ['#0A1210', '#1D362C', '#E7EEE8', '#FFC4B0', '#FF5A36'],
    },
  ],
  libraryPalettes: ['medianoche-oro', 'bosque-oro', 'vino-rosa-viejo', 'salvia', 'marfil-champana'],
  defaultPalette: 'atardecer',
});

const rings = make('anillos', {
  eventTypes: ['quince', 'sweet16'],
  style: ['fiesta'],
  tone: 'dark',
  mediaSlots: [slot('opening', 'none'), slot('hero', 'none')],
  palettes: [
    {
      id: 'fucsia',
      name: { es: 'Fucsia', en: 'Fuchsia' },
      swatches: ['#1a0610', '#3a0b20', '#f7eddf', '#ff4a1c', '#e4007c'],
    },
    {
      id: 'ultravioleta',
      name: { es: 'Ultravioleta', en: 'Ultraviolet' },
      swatches: ['#150a2b', '#2c1560', '#f5eff9', '#ffc02e', '#8748f2'],
    },
  ],
  libraryPalettes: ['oro-rosa-perla', 'lila-plata', 'rojo-oro', 'esmeralda-oro'],
  defaultPalette: 'fucsia',
});

const today = [sunset, rings];

/** Un catálogo de doce, como el que llega después. */
const catalog: RecommendManifest[] = [
  sunset,
  rings,
  make('velo', {
    eventTypes: ['wedding'],
    style: ['romantica', 'clasica'],
    mediaSlots: [slot('cover', 'image|video')],
    libraryPalettes: ['marfil-champana', 'salvia', 'rubor-terracota', 'azul-polvo-plata'],
  }),
  make('jardin', {
    eventTypes: ['wedding'],
    style: ['botanica', 'nocturna'],
    tone: 'dark',
    mediaSlots: [slot('opening', 'none')],
    libraryPalettes: ['bosque-oro', 'medianoche-oro', 'salvia'],
  }),
  make('marea', {
    eventTypes: ['wedding'],
    style: ['playa'],
    libraryPalettes: ['arena-coral', 'azul-polvo-plata', 'durazno-oliva'],
  }),
  make('piedra', {
    eventTypes: ['wedding'],
    style: ['arquitectonica', 'clasica'],
    libraryPalettes: ['piedra-cobre', 'esmoquin', 'marfil-champana'],
  }),
  make('carta', {
    eventTypes: ['wedding'],
    style: ['romantica', 'editorial'],
    libraryPalettes: ['vino-rosa-viejo', 'lavanda-perla', 'marfil-champana'],
  }),
  make('constelacion', {
    eventTypes: ['wedding', 'quince'],
    style: ['nocturna', 'clasica'],
    tone: 'dark',
    mediaSlots: [slot('opening', 'none')],
    libraryPalettes: ['medianoche-oro', 'azul-rey-plata', 'lila-plata'],
  }),
  make('corona', {
    eventTypes: ['quince'],
    style: ['clasica', 'romantica'],
    libraryPalettes: ['oro-rosa-perla', 'lila-plata', 'esmeralda-oro', 'rojo-oro'],
  }),
  make('neon', {
    eventTypes: ['sweet16', 'quince'],
    style: ['neon', 'fiesta'],
    tone: 'dark',
    libraryPalettes: ['neon-rosa', 'menta-lila', 'sol-violeta'],
  }),
  make('petalos', {
    eventTypes: ['quince', 'sweet16'],
    style: ['botanica', 'romantica'],
    libraryPalettes: ['oro-rosa-perla', 'menta-lila', 'lila-plata'],
  }),
  make('promocion', {
    eventTypes: ['graduation'],
    style: ['graduacion', 'editorial'],
    tone: 'dark',
    libraryPalettes: ['marino-oro', 'vino-crema', 'grafito-blanco'],
  }),
];

const color = (id: (typeof GUIDE_COLORS)[number]['id']) =>
  GUIDE_COLORS.find((entry) => entry.id === id)!.hex;
const slugs = (list: { slug: string }[]) => list.map((entry) => entry.slug);

describe('color', () => {
  it('la distancia entre tonos da la vuelta al círculo', () => {
    expect(hueDistance(350, 10)).toBe(20);
    expect(hueDistance(0, 180)).toBe(180);
    expect(hueDistance(90, 90)).toBe(0);
  });

  it('un color se parece más a su vecino que a su opuesto', () => {
    expect(colorCloseness('#E4007C', '#FF3FA4')).toBeGreaterThan(
      colorCloseness('#E4007C', '#0E8A5F'),
    );
    expect(colorCloseness('#2546C8', '#2546C8')).toBeCloseTo(1, 5);
  });

  it('un gris no se parece a un color por su tono', () => {
    expect(colorCloseness('#808080', '#B5121B')).toBeLessThan(0.5);
    expect(colorCloseness('#808080', '#8A8A8A')).toBeGreaterThan(0.9);
  });
});

describe('paletas', () => {
  it('lee el color de firma y la luz de paletas propias y de la biblioteca', () => {
    expect(paletteAccent({ id: 'medianoche-oro', swatches: [] })).toBe('#D4B46A');
    expect(paletteAccent({ id: 'fucsia', swatches: ['#1a0610', '#e4007c'] })).toBe('#e4007c');
    expect(paletteLight({ id: 'medianoche-oro', swatches: [] })).toBe('night');
    expect(paletteLight({ id: 'salvia', swatches: [] })).toBe('day');
    expect(paletteLight({ id: 'propia', swatches: ['#f6f2ea', '#1c1f24'] })).toBe('day');
    expect(paletteLight({ id: 'propia', swatches: ['#101418', '#f3efe7'] })).toBe('night');
  });

  it('sin color ni luz elige la paleta por defecto', () => {
    expect(pickPalette(sunset, {}).id).toBe('atardecer');
    expect(pickPalette(rings, {}).id).toBe('fucsia');
  });

  it('elige el color de firma más cercano en tono', () => {
    expect(pickPalette(sunset, { color: color('gold') }).id).toMatch(/oro|champana/);
    expect(pickPalette(sunset, { color: color('green') }).id).toBe('salvia');
    expect(pickPalette(sunset, { color: color('coral') }).id).toBe('atardecer');
    expect(pickPalette(rings, { color: color('purple') }).id).toBe('ultravioleta');
    expect(pickPalette(rings, { color: color('fuchsia') }).id).toBe('fucsia');
    expect(pickPalette(rings, { color: color('green') }).id).toBe('esmeralda-oro');
    expect(pickPalette(rings, { color: color('red') }).id).toBe('rojo-oro');
  });

  it('entre colores parecidos gana la que encaja con día o noche', () => {
    // Tres paletas doradas: de día, la clara; de noche, una de fondo oscuro.
    expect(pickPalette(sunset, { color: color('gold'), light: 'day' }).id).toBe('marfil-champana');
    expect(pickPalette(sunset, { color: color('gold'), light: 'night' }).id).toMatch(
      /^(medianoche|bosque)-oro$/,
    );
  });

  it('solo con día o noche prefiere la paleta por defecto si encaja', () => {
    expect(pickPalette(sunset, { light: 'night' }).id).toBe('atardecer');
    expect(pickPalette(sunset, { light: 'day' }).id).toBe('salvia');
    expect(pickPalette(rings, { light: 'day' }).id).toBe('oro-rosa-perla');
  });

  it('un color que no es hexadecimal se ignora', () => {
    expect(pickPalette(rings, { color: 'rojo' as never }).id).toBe('fucsia');
  });
});

describe('recommend con las dos colecciones de hoy', () => {
  it('sin respuestas devuelve todas en el orden del catálogo, con su paleta por defecto', () => {
    expect(recommend({}, today)).toEqual([
      { slug: 'sol', palette: 'atardecer', score: 0, reasons: [] },
      { slug: 'anillos', palette: 'fucsia', score: 0, reasons: [] },
    ]);
  });

  it('el tipo de evento deja solo las colecciones de ese tipo', () => {
    expect(slugs(recommend({ eventType: 'wedding' }, today))).toEqual(['sol']);
    expect(slugs(recommend({ eventType: 'quince' }, today))).toEqual(['anillos']);
    expect(slugs(recommend({ eventType: 'sweet16' }, today))).toEqual(['anillos']);
    expect(recommend({ eventType: 'wedding' }, today)[0]).toMatchObject({
      score: 100,
      reasons: ['eventType'],
    });
  });

  it('si no hay colección para ese tipo, las devuelve todas sin ese motivo', () => {
    const list = recommend({ eventType: 'graduation', mood: 'festive' }, today);
    expect(slugs(list)).toEqual(['anillos', 'sol']);
    expect(list.every((entry) => !entry.reasons.includes('eventType'))).toBe(true);
  });

  it('aplica color y luz a la paleta y explica los motivos', () => {
    const [first] = recommend(
      {
        eventType: 'quince',
        mood: 'festive',
        light: 'night',
        media: 'illustration',
        color: color('purple'),
      },
      today,
    );
    expect(first).toEqual({
      slug: 'anillos',
      palette: 'ultravioleta',
      score: expect.any(Number),
      reasons: ['eventType', 'mood', 'light', 'media', 'color'],
    });
    expect(first!.score).toBeGreaterThan(90);
  });

  it('pedir fotos en una colección de pura ilustración baja la puntuación, no la quita', () => {
    const [withPhotos] = recommend({ eventType: 'wedding', media: 'photos' }, today);
    const [withArt] = recommend({ eventType: 'wedding', media: 'illustration' }, today);
    expect(withPhotos!.slug).toBe('sol');
    expect(withPhotos!.reasons).not.toContain('media');
    expect(withPhotos!.score).toBeLessThan(withArt!.score);
  });
});

describe('recommend con un catálogo de doce', () => {
  it('ordena por ambiente dentro del tipo de evento', () => {
    expect(
      slugs(recommend({ eventType: 'wedding', mood: 'natural' }, catalog)).slice(0, 2),
    ).toEqual(['jardin', 'marea']);
    expect(slugs(recommend({ eventType: 'wedding', mood: 'romantic' }, catalog))[0]).toBe('velo');
    expect(slugs(recommend({ eventType: 'sweet16', mood: 'modern' }, catalog))[0]).toBe('neon');
    expect(slugs(recommend({ eventType: 'graduation' }, catalog))).toEqual(['promocion']);
  });

  it('nunca recomienda una colección de otro tipo de evento si hay de ese tipo', () => {
    for (const eventType of ['wedding', 'quince', 'sweet16', 'graduation'] as const) {
      const list = recommend({ eventType, mood: 'festive', light: 'night' }, catalog);
      expect(list.length).toBeGreaterThan(0);
      for (const entry of list) {
        const manifest = catalog.find((candidate) => candidate.slug === entry.slug)!;
        expect(manifest.eventTypes).toContain(eventType);
      }
    }
  });

  it('de día prefiere fondos claros y de noche oscuros', () => {
    const day = recommend({ eventType: 'wedding', mood: 'elegant', light: 'day' }, catalog);
    const night = recommend({ eventType: 'wedding', mood: 'elegant', light: 'night' }, catalog);
    expect(catalog.find((entry) => entry.slug === day[0]!.slug)!.tone).toBe('light');
    expect(catalog.find((entry) => entry.slug === night[0]!.slug)!.tone).toBe('dark');
  });

  it('con fotos o pura ilustración desempata entre ambientes iguales', () => {
    const photos = recommend({ eventType: 'wedding', mood: 'natural', media: 'photos' }, catalog);
    const art = recommend(
      { eventType: 'wedding', mood: 'natural', media: 'illustration' },
      catalog,
    );
    expect(photos[0]!.slug).toBe('marea');
    expect(art[0]!.slug).toBe('jardin');
  });

  it('cada recomendación trae una paleta que la colección ofrece', () => {
    for (const { hex } of GUIDE_COLORS) {
      for (const light of ['day', 'night'] as const) {
        for (const entry of recommend({ color: hex, light }, catalog)) {
          const manifest = catalog.find((candidate) => candidate.slug === entry.slug)!;
          const ids = [
            ...manifest.palettes.map((palette) => palette.id),
            ...manifest.libraryPalettes,
          ];
          expect(ids).toContain(entry.palette);
          expect(entry.score).toBeGreaterThanOrEqual(0);
          expect(entry.score).toBeLessThanOrEqual(100);
        }
      }
    }
  });

  it('es estable: las mismas respuestas dan el mismo orden', () => {
    const answers = { eventType: 'wedding', mood: 'elegant', color: color('gold') } as const;
    expect(recommend(answers, catalog)).toEqual(recommend(answers, catalog));
    expect(recommend(answers, catalog)[0]!.score).toBeGreaterThanOrEqual(
      recommend(answers, catalog)[1]!.score,
    );
  });

  it('no modifica la lista de manifiestos', () => {
    const before = slugs(catalog);
    recommend({ mood: 'festive' }, catalog);
    expect(slugs(catalog)).toEqual(before);
  });
});

describe('tipos de evento disponibles', () => {
  it('solo ofrece tipos con al menos una colección, en el orden de la plataforma', () => {
    expect(availableEventTypes(today, EVENT_TYPES)).toEqual(['wedding', 'quince', 'sweet16']);
    expect(availableEventTypes(catalog, EVENT_TYPES)).toEqual([
      'wedding',
      'quince',
      'sweet16',
      'graduation',
    ]);
  });
});

describe('respuestas guardadas', () => {
  it('lee lo que reconoce y descarta lo demás', () => {
    const raw = JSON.stringify({
      eventType: 'quince',
      mood: 'festive',
      light: 'tarde',
      media: 'photos',
      color: '#E4007C',
      extra: true,
    });
    expect(parseGuideAnswers(raw, EVENT_TYPES)).toEqual({
      eventType: 'quince',
      mood: 'festive',
      media: 'photos',
      color: '#E4007C',
    });
  });

  it('nunca lanza con texto roto', () => {
    expect(parseGuideAnswers(null, EVENT_TYPES)).toEqual({});
    expect(parseGuideAnswers('{', EVENT_TYPES)).toEqual({});
    expect(parseGuideAnswers('"hola"', EVENT_TYPES)).toEqual({});
    expect(parseGuideAnswers('null', EVENT_TYPES)).toEqual({});
  });

  it('descarta un tipo de evento que ya no se ofrece', () => {
    expect(parseGuideAnswers('{"eventType":"graduation"}', ['wedding'])).toEqual({});
  });
});

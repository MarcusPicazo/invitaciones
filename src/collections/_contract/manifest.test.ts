import { describe, expect, it } from 'vitest';

import { checkManifest, checkTheme } from './check';
import { FONT_PAIRS, fontPairFamilies, getFontPair, isFontPairId } from './fontPairs';
import {
  collectionHasPalette,
  collectionManifestSchema,
  collectionPalettes,
  defaultCollectionPalette,
  mediaSummary,
  type CollectionManifest,
} from './types';

const label = (text: string) => ({ es: text, en: text });

const valid: CollectionManifest = {
  slug: 'prueba',
  version: '1.0.0',
  name: label('Prueba'),
  tagline: label('Una línea'),
  description: label('Una descripción'),
  eventTypes: ['wedding'],
  pieces: ['invitation', 'site'],
  palettes: [
    { id: 'propia', name: label('Propia'), swatches: ['#101010', '#f0f0f0', '#ff5a36'] },
    'salvia',
    'medianoche-oro',
  ],
  defaultPalette: 'propia',
  fontPairs: ['editorial', 'romantica'],
  defaultFontPair: 'editorial',
  fonts: [
    { family: 'Bodoni Moda', role: 'display', preload: false },
    { family: 'Hanken Grotesk', role: 'text', preload: false },
    { family: 'Cormorant Garamond', role: 'display', preload: false },
    { family: 'Figtree', role: 'text', preload: false },
  ],
  intros: [{ id: 'velo', name: label('Velo') }],
  defaultIntro: 'velo',
  sections: [
    { id: 'story', fixed: false },
    { id: 'venues', fixed: true },
  ],
  sectionOrder: true,
  mediaSlots: [
    {
      id: 'cover',
      piece: 'site',
      section: 'hero',
      kind: 'image|video',
      requirement: 'required',
      aspect: '4:5',
      maxVideoSeconds: 15,
      label: label('Portada'),
    },
    {
      id: 'opening',
      piece: 'invitation',
      section: 'opening',
      kind: 'none',
      label: label('Apertura'),
    },
  ],
  webgl: false,
  motionLevels: ['cine', 'suave', 'minimo'],
  style: ['editorial'],
  thumbnails: { en: {}, es: {} },
};

const problems = (change: Partial<CollectionManifest>) => {
  const result = collectionManifestSchema.safeParse({ ...valid, ...change });
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('manifiesto', () => {
  it('acepta un manifiesto completo', () => {
    expect(problems({})).toEqual([]);
    expect(checkManifest(valid, 'prueba')).toEqual([]);
  });

  it('exige paletas resolubles, sin choques ni repetidas', () => {
    expect(problems({ palettes: ['no-existe'], defaultPalette: 'no-existe' })).toEqual([
      'palettes.0',
    ]);
    expect(
      problems({
        palettes: [{ id: 'salvia', name: label('Mi salvia'), swatches: ['#000000', '#ffffff'] }],
        defaultPalette: 'salvia',
      }),
    ).toEqual(['palettes.0.id']);
    expect(problems({ palettes: ['salvia', 'salvia'], defaultPalette: 'salvia' })).toEqual([
      'palettes',
    ]);
    expect(problems({ defaultPalette: 'esmoquin' })).toEqual(['defaultPalette']);
  });

  it('exige pares tipográficos conocidos, de uno a tres, con su valor por defecto', () => {
    expect(problems({ fontPairs: ['gotica' as never] })).toContain('fontPairs.0');
    expect(problems({ fontPairs: [] })).toContain('fontPairs');
    expect(problems({ fontPairs: ['editorial', 'romantica', 'moderna', 'romana'] })).toContain(
      'fontPairs',
    );
    expect(problems({ defaultFontPair: 'moderna' })).toEqual(['defaultFontPair']);
    expect(problems({ fontPairs: ['editorial', 'editorial'] })).toEqual(['fontPairs']);
  });

  it('avisa si falta declarar una familia de un par tipográfico', () => {
    const missing = { ...valid, fonts: valid.fonts.slice(0, 2) };
    expect(checkManifest(missing, 'prueba')).toEqual([
      expect.stringContaining('"Cormorant Garamond"'),
      expect.stringContaining('"Figtree"'),
    ]);
  });

  it('exige al menos una apertura y que la de por defecto exista', () => {
    expect(problems({ intros: [] })).toContain('intros');
    expect(problems({ defaultIntro: 'otra' })).toEqual(['defaultIntro']);
  });

  it('exige el nivel de movimiento mínimo y al menos una etiqueta de estilo', () => {
    expect(problems({ motionLevels: ['cine', 'suave'] })).toEqual(['motionLevels']);
    expect(problems({ style: [] })).toEqual(['style']);
    expect(problems({ style: ['barroca' as never] })).toEqual(['style.0']);
  });

  it('valida los espacios de medios', () => {
    const [cover, opening] = valid.mediaSlots as [
      CollectionManifest['mediaSlots'][number],
      CollectionManifest['mediaSlots'][number],
    ];
    expect(problems({ mediaSlots: [cover, { ...opening, id: 'cover' }] })).toEqual(['mediaSlots']);
    expect(problems({ mediaSlots: [{ ...cover, requirement: undefined }] })).toEqual([
      'mediaSlots.0.requirement',
    ]);
    expect(problems({ mediaSlots: [{ ...opening, requirement: 'optional' }] })).toEqual([
      'mediaSlots.0.requirement',
    ]);
    expect(problems({ mediaSlots: [{ ...cover, maxVideoSeconds: 30 }] })).toEqual([
      'mediaSlots.0.maxVideoSeconds',
    ]);
    expect(problems({ mediaSlots: [{ ...cover, kind: 'image' }] })).toEqual([
      'mediaSlots.0.maxVideoSeconds',
    ]);
    expect(problems({ pieces: ['invitation'] })).toEqual(['mediaSlots.0.piece']);
    // El álbum se puede declarar aunque la pieza todavía no exista.
    expect(problems({ mediaSlots: [{ ...cover, piece: 'album' }] })).toEqual([]);
    expect(problems({ mediaSlots: [{ ...cover, fills: 'storyMilestones' }] })).toEqual([
      'mediaSlots.0.fills',
    ]);
  });

  it('no admite secciones repetidas', () => {
    expect(
      problems({
        sections: [
          { id: 'story', fixed: false },
          { id: 'story', fixed: true },
        ],
      }),
    ).toEqual(['sections']);
  });
});

describe('ayudantes del manifiesto', () => {
  it('resuelve las paletas propias y las de la biblioteca', () => {
    const palettes = collectionPalettes(valid);
    expect(palettes.map((palette) => [palette.id, palette.source])).toEqual([
      ['propia', 'own'],
      ['salvia', 'library'],
      ['medianoche-oro', 'library'],
    ]);
    expect(palettes[0]?.tokens).toBeUndefined();
    expect(palettes[1]?.name).toEqual({ es: 'Salvia', en: 'Sage' });
    expect(palettes[1]?.swatches).toEqual(['#1E2A24', '#F3F4EE', '#7C8F7A', '#B9A77A', '#E3E8DC']);
    expect(palettes[1]?.tokens?.accentOnBase).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('sabe si la colección ofrece una paleta y cuál es la de por defecto', () => {
    expect(collectionHasPalette(valid, 'propia')).toBe(true);
    expect(collectionHasPalette(valid, 'salvia')).toBe(true);
    expect(collectionHasPalette(valid, 'esmoquin')).toBe(false);
    expect(collectionHasPalette(valid, undefined)).toBe(false);
    expect(defaultCollectionPalette(valid)?.id).toBe('propia');
    expect(defaultCollectionPalette({ ...valid, defaultPalette: 'salvia' })?.source).toBe(
      'library',
    );
  });

  it('resume los medios para el catálogo', () => {
    const [cover, opening] = valid.mediaSlots as [
      CollectionManifest['mediaSlots'][number],
      CollectionManifest['mediaSlots'][number],
    ];
    expect(mediaSummary(valid)).toBe('video');
    expect(mediaSummary({ mediaSlots: [{ ...cover, kind: 'image' }, opening] })).toBe('photos');
    expect(mediaSummary({ mediaSlots: [opening] })).toBe('art');
    expect(mediaSummary({ mediaSlots: [] })).toBe('art');
  });
});

describe('checkTheme', () => {
  const css = `
    .cl-prueba { color: red; }
    .cl-prueba[data-palette-mode='tokens'] { --x: var(--p-ink); }
    .cl-prueba[data-font-pair="romantica"] { --y: 1; }
    :is([data-motion='reduced'] .cl-prueba) { animation: none; }
  `;

  it('acepta un tema que responde a todo lo que ofrece el manifiesto', () => {
    expect(checkTheme(css, valid)).toEqual([]);
  });

  it('avisa de lo que falta', () => {
    expect(checkTheme('.cl-otra {}', valid)).toHaveLength(4);
    expect(checkTheme(css.replace("data-palette-mode='tokens'", 'x'), valid)).toEqual([
      expect.stringContaining('tokens'),
    ]);
    expect(checkTheme(css.replace('romantica', 'otra'), valid)).toEqual([
      expect.stringContaining('romantica'),
    ]);
    const twoOwn = {
      ...valid,
      palettes: [
        ...valid.palettes,
        { id: 'segunda', name: label('Segunda'), swatches: ['#000000', '#ffffff'] },
      ],
    };
    expect(checkTheme(css, twoOwn)).toEqual([expect.stringContaining('segunda')]);
  });

  it('una colección solo con paletas de la biblioteca puede usar las variables directo', () => {
    const tokensOnly = { ...valid, palettes: ['salvia'], defaultPalette: 'salvia' };
    const direct = css.replace("[data-palette-mode='tokens']", '');
    expect(checkTheme(direct, tokensOnly)).toEqual([]);
  });
});

describe('pares tipográficos', () => {
  it('son los siete de la plataforma', () => {
    expect(FONT_PAIRS.map((pair) => pair.id)).toEqual([
      'editorial',
      'romantica',
      'moderna',
      'romana',
      'caligrafica',
      'grotesca',
      'fiesta',
    ]);
    expect(isFontPairId('fiesta')).toBe(true);
    expect(isFontPairId('gotica')).toBe(false);
    expect(getFontPair('editorial')).toMatchObject({
      display: 'Bodoni Moda',
      text: 'Hanken Grotesk',
    });
    expect(getFontPair(undefined)).toBeUndefined();
  });

  it('la caligráfica suma Pinyon Script solo para los nombres', () => {
    expect(fontPairFamilies(getFontPair('caligrafica')!)).toEqual([
      'Cormorant Garamond',
      'Work Sans',
      'Pinyon Script',
    ]);
    expect(fontPairFamilies(getFontPair('moderna')!)).toEqual([
      'Instrument Serif',
      'Instrument Sans',
    ]);
  });
});

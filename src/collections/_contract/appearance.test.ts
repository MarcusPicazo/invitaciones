import { describe, expect, it } from 'vitest';

import {
  applySectionVisibility,
  collectionPaletteIds,
  collectionPalettes,
  isSectionVisible,
  mediaForSlot,
  mediaLabel,
  mediaLostOnSwitch,
  missingRequiredMedia,
  resolveAppearance,
  resolveSections,
} from './appearance';
import { parseEventData, type EventData, type MediaItem } from './schema';
import type { CollectionManifest, MediaSlot } from './types';

/** Manifiesto de mentira: solo lo que leen estas funciones. */
type TestManifest = Pick<
  CollectionManifest,
  | 'palettes'
  | 'libraryPalettes'
  | 'defaultPalette'
  | 'customAccent'
  | 'fontPairs'
  | 'defaultFontPair'
  | 'intros'
  | 'defaultIntro'
  | 'motionLevels'
  | 'sections'
  | 'sectionsReorderable'
  | 'mediaSlots'
>;

const slot = (partial: Partial<MediaSlot> & Pick<MediaSlot, 'id'>): MediaSlot => ({
  piece: 'site',
  section: 'hero',
  kind: 'image',
  requirement: 'optional',
  label: { es: partial.id, en: partial.id },
  ...partial,
});

const manifest: TestManifest = {
  palettes: [
    {
      id: 'propia',
      name: { es: 'Propia', en: 'Own' },
      swatches: ['#101010', '#F0F0F0', '#E4007C'],
    },
  ],
  libraryPalettes: ['salvia', 'medianoche-oro'],
  defaultPalette: 'propia',
  customAccent: true,
  fontPairs: ['romantica', 'moderna'],
  defaultFontPair: 'romantica',
  intros: [
    { id: 'letras', name: { es: 'Letras', en: 'Letters' } },
    { id: 'sello', name: { es: 'Sello', en: 'Seal' } },
  ],
  defaultIntro: 'letras',
  motionLevels: ['cine', 'suave', 'minimo'],
  sections: [
    { id: 'hero', fixed: true },
    { id: 'story', fixed: false },
    { id: 'schedule', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'closing', fixed: false },
  ],
  sectionsReorderable: true,
  mediaSlots: [
    slot({ id: 'opening', piece: 'invitation', kind: 'none', requirement: 'none' }),
    slot({ id: 'cover', kind: 'image|video', requirement: 'required', aspect: '4:5' }),
    slot({ id: 'story', section: 'story', max: 3 }),
    slot({ id: 'clip', kind: 'video' }),
  ],
};

const baseInput = {
  type: 'quince',
  title: { es: 'XV de Valentina' },
  date: '2027-05-08',
  time: '18:00',
  timeZone: 'America/Chicago',
  locales: ['es', 'en'],
  primaryLocale: 'es',
  country: 'US',
  protagonists: [{ name: 'Valentina' }],
  damas: [{ name: 'Camila' }, { name: 'Renata' }],
  chambelanes: [{ name: 'Diego' }],
  sections: {
    story: { enabled: true, milestones: [{ title: { es: 'Nació' } }] },
    schedule: { enabled: true, items: [{ time: '18:00', title: { es: 'Misa' } }] },
    lodging: { enabled: true, items: [{ name: 'Hotel Central' }] },
    music: { enabled: true, playlist: [{ title: 'Tiempo de vals' }] },
    gallery: { enabled: true },
  },
} as const;

const dataWith = (appearance: Record<string, unknown> = {}): EventData =>
  parseEventData({ ...baseInput, appearance });

const image = (src: string): MediaItem => ({ kind: 'image', src });
const video = (src: string, poster?: string): MediaItem => ({ kind: 'video', src, poster });

describe('collectionPalettes', () => {
  it('lista primero las propias y luego las de la biblioteca', () => {
    const options = collectionPalettes(manifest);
    expect(options.map((option) => [option.id, option.source])).toEqual([
      ['propia', 'collection'],
      ['salvia', 'library'],
      ['medianoche-oro', 'library'],
    ]);
    expect(options[1]?.swatches).toHaveLength(5);
    expect(collectionPaletteIds(manifest)).toEqual(['propia', 'salvia', 'medianoche-oro']);
  });

  it('ignora un id que no existe en la biblioteca', () => {
    const options = collectionPalettes({ palettes: [], libraryPalettes: ['salvia', 'no-existe'] });
    expect(options.map((option) => option.id)).toEqual(['salvia']);
  });
});

describe('resolveAppearance', () => {
  it('sin nada elegido usa los valores por defecto del manifiesto', () => {
    const resolved = resolveAppearance(manifest, dataWith().appearance);
    expect(resolved).toMatchObject({
      paletteId: 'propia',
      palette: undefined,
      customAccent: undefined,
      fontPairId: 'romantica',
      intro: 'letras',
      motion: 'cine',
    });
    expect(resolved.fontPair?.display).toBe('Cormorant Garamond');
  });

  it('respeta lo elegido cuando la colección lo ofrece', () => {
    const resolved = resolveAppearance(
      manifest,
      dataWith({ palette: 'salvia', fontPair: 'moderna', intro: 'sello', motion: 'suave' })
        .appearance,
    );
    expect(resolved.paletteId).toBe('salvia');
    expect(resolved.palette?.accent).toBe('#7C8F7A');
    expect(resolved.palette?.custom).toBe(false);
    expect(resolved.fontPairId).toBe('moderna');
    expect(resolved.intro).toBe('sello');
    expect(resolved.motion).toBe('suave');
  });

  it('lo que la colección no ofrece cae a su valor por defecto', () => {
    const resolved = resolveAppearance(
      manifest,
      dataWith({ palette: 'neon-rosa', fontPair: 'grotesca', intro: 'otra' }).appearance,
    );
    expect(resolved.paletteId).toBe('propia');
    expect(resolved.fontPairId).toBe('romantica');
    expect(resolved.intro).toBe('letras');
  });

  it('"Mi color" se aplica sobre una paleta de la biblioteca', () => {
    const onLibrary = resolveAppearance(
      manifest,
      dataWith({ palette: 'medianoche-oro', customAccent: '#0057b8' }).appearance,
    );
    expect(onLibrary.paletteId).toBe('medianoche-oro');
    expect(onLibrary.customAccent).toBe('#0057b8');
    expect(onLibrary.palette?.custom).toBe(true);
    expect(onLibrary.palette?.accent).toBe('#0057B8');
    expect(onLibrary.palette?.ink).toBe('#0C1222');
  });

  it('"Mi color" sobre una paleta propia toma la primera de la biblioteca', () => {
    const resolved = resolveAppearance(
      manifest,
      dataWith({ palette: 'propia', customAccent: '#0057B8' }).appearance,
    );
    expect(resolved.paletteId).toBe('salvia');
    expect(resolved.palette?.custom).toBe(true);
  });

  it('ignora "Mi color" si la colección no lo admite', () => {
    const resolved = resolveAppearance(
      { ...manifest, customAccent: false },
      dataWith({ palette: 'salvia', customAccent: '#0057B8' }).appearance,
    );
    expect(resolved.customAccent).toBeUndefined();
    expect(resolved.palette?.custom).toBe(false);
    expect(resolved.palette?.accent).toBe('#7C8F7A');
  });
});

describe('resolveSections', () => {
  const ids = (appearance: Record<string, unknown>, from: TestManifest = manifest) =>
    resolveSections(from, dataWith(appearance).appearance).map(
      (section) => `${section.id}${section.visible ? '' : ':oculta'}`,
    );

  it('sin elección conserva el orden de la colección y todo visible', () => {
    expect(ids({})).toEqual(['hero', 'story', 'schedule', 'venues', 'closing']);
  });

  it('aplica la visibilidad, salvo en las fijas', () => {
    expect(
      ids({
        sections: [
          { id: 'story', visible: false },
          { id: 'hero', visible: false },
        ],
      }),
    ).toContain('story:oculta');
    const resolved = resolveSections(
      manifest,
      dataWith({ sections: [{ id: 'hero', visible: false }] }).appearance,
    );
    expect(resolved.find((section) => section.id === 'hero')).toEqual({
      id: 'hero',
      fixed: true,
      visible: true,
    });
  });

  it('aplica el orden del anfitrión; las fijas conservan su lugar', () => {
    expect(
      ids({
        sections: [
          { id: 'closing', visible: true },
          { id: 'schedule', visible: true },
        ],
      }),
      // `story` no se mencionó: queda al final de las que se pueden mover.
    ).toEqual(['hero', 'closing', 'schedule', 'venues', 'story']);
  });

  it('una lista completa se respeta tal cual, también con una fija en medio', () => {
    expect(
      ids({
        sections: [
          { id: 'hero', visible: true },
          { id: 'schedule', visible: true },
          { id: 'closing', visible: false },
          { id: 'venues', visible: true },
          { id: 'story', visible: true },
        ],
      }),
    ).toEqual(['hero', 'schedule', 'closing:oculta', 'venues', 'story']);
  });

  it('aunque el evento intente mover una fija, no se mueve', () => {
    expect(
      ids({
        sections: [
          { id: 'story', visible: true },
          { id: 'venues', visible: true },
          { id: 'hero', visible: true },
        ],
      }),
    ).toEqual(['hero', 'story', 'schedule', 'venues', 'closing']);
  });

  it('si la colección no deja reordenar, el orden es el suyo', () => {
    expect(
      ids(
        {
          sections: [
            { id: 'closing', visible: false },
            { id: 'story', visible: true },
          ],
        },
        { ...manifest, sectionsReorderable: false },
      ),
    ).toEqual(['hero', 'story', 'schedule', 'venues', 'closing:oculta']);
  });

  it('ignora ids que la colección no tiene', () => {
    expect(ids({ sections: [{ id: 'travel', visible: false }] })).toEqual([
      'hero',
      'story',
      'schedule',
      'venues',
      'closing',
    ]);
  });

  it('isSectionVisible es cierto si nadie la ocultó', () => {
    const { appearance } = dataWith({ sections: [{ id: 'story', visible: false }] });
    expect(isSectionVisible(appearance, 'story')).toBe(false);
    expect(isSectionVisible(appearance, 'schedule')).toBe(true);
  });
});

describe('applySectionVisibility', () => {
  it('sin `appearance.sections` devuelve el mismo objeto', () => {
    const data = dataWith();
    expect(applySectionVisibility(data)).toBe(data);
  });

  it('con todo visible devuelve el mismo objeto', () => {
    const data = dataWith({
      sections: [
        { id: 'story', visible: true },
        { id: 'court', visible: true },
      ],
    });
    expect(applySectionVisibility(data)).toBe(data);
  });

  it('apaga las secciones ocultas que tienen interruptor', () => {
    const data = dataWith({
      sections: [
        { id: 'story', visible: false },
        { id: 'lodging', visible: false },
        { id: 'music', visible: false },
        { id: 'schedule', visible: true },
      ],
    });
    const result = applySectionVisibility(data);
    expect(result).not.toBe(data);
    expect(result.sections.story.enabled).toBe(false);
    expect(result.sections.lodging.enabled).toBe(false);
    expect(result.sections.music.enabled).toBe(false);
    expect(result.sections.schedule.enabled).toBe(true);
    // El contenido se conserva: volver a mostrarla no pierde nada.
    expect(result.sections.story.milestones).toBe(data.sections.story.milestones);
    expect(result.sections.lodging.items).toHaveLength(1);
    // Lo que no se tocó es el mismo objeto.
    expect(result.sections.schedule).toBe(data.sections.schedule);
    expect(result.appearance).toBe(data.appearance);
    expect(result.damas).toBe(data.damas);
  });

  it('no modifica los datos originales', () => {
    const data = dataWith({ sections: [{ id: 'story', visible: false }] });
    const before = structuredClone(data);
    applySectionVisibility(data);
    expect(data).toEqual(before);
  });

  it('`countdown` y `closing` se apagan por su interruptor', () => {
    const data = dataWith({
      sections: [
        { id: 'countdown', visible: false },
        { id: 'closing', visible: false },
      ],
    });
    expect(data.sections.countdown.enabled).toBe(true);
    const result = applySectionVisibility(data);
    expect(result.sections.countdown.enabled).toBe(false);
    expect(result.sections.closing.enabled).toBe(false);
  });

  it('`court` vacía damas y chambelanes', () => {
    const data = dataWith({ sections: [{ id: 'court', visible: false }] });
    const result = applySectionVisibility(data);
    expect(result.damas).toEqual([]);
    expect(result.chambelanes).toEqual([]);
    expect(result.sections).toBe(data.sections);
    expect(data.damas).toHaveLength(2);
  });

  it('ignora los ids sin equivalente en el esquema', () => {
    const data = dataWith({
      sections: [
        { id: 'hero', visible: false },
        { id: 'venues', visible: false },
        { id: 'travel', visible: false },
        { id: 'voices', visible: false },
      ],
    });
    expect(applySectionVisibility(data)).toBe(data);
  });

  it('si lo oculto ya estaba apagado devuelve el mismo objeto', () => {
    const data = dataWith({
      sections: [
        { id: 'gifts', visible: false },
        { id: 'notes', visible: false },
      ],
    });
    expect(data.sections.gifts.enabled).toBe(false);
    expect(applySectionVisibility(data)).toBe(data);
  });

  it('las secciones fijas de la colección nunca se ocultan', () => {
    const data = dataWith({
      sections: [
        { id: 'closing', visible: false },
        { id: 'story', visible: false },
      ],
    });
    const result = applySectionVisibility(data, ['hero', 'closing']);
    expect(result.sections.closing.enabled).toBe(true);
    expect(result.sections.story.enabled).toBe(false);
    expect(applySectionVisibility(data, ['closing', 'story'])).toBe(data);
  });

  it('el resultado sigue cumpliendo el esquema', () => {
    const data = dataWith({
      sections: [
        { id: 'story', visible: false },
        { id: 'court', visible: false },
        { id: 'gallery', visible: false },
      ],
    });
    const result = applySectionVisibility(data);
    expect(parseEventData(result)).toEqual(result);
  });
});

describe('mediaForSlot', () => {
  it('entrega solo los tipos que el espacio admite y como mucho `max`', () => {
    const { appearance } = dataWith({
      media: {
        story: [
          image('a.jpg'),
          video('b.mp4', 'b.jpg'),
          image('c.jpg'),
          image('d.jpg'),
          image('e.jpg'),
        ],
      },
    });
    expect(mediaForSlot(manifest, appearance, 'story').map((item) => item.src)).toEqual([
      'a.jpg',
      'c.jpg',
      'd.jpg',
    ]);
  });

  it('sin `max`, un solo archivo', () => {
    const { appearance } = dataWith({ media: { cover: [image('a.jpg'), image('b.jpg')] } });
    expect(mediaForSlot(manifest, appearance, 'cover')).toHaveLength(1);
  });

  it('un video sin póster no se entrega', () => {
    const { appearance } = dataWith({
      media: { cover: [video('sin.mp4')], clip: [video('con.mp4', 'con.jpg'), image('a.jpg')] },
    });
    expect(mediaForSlot(manifest, appearance, 'cover')).toEqual([]);
    expect(mediaForSlot(manifest, appearance, 'clip').map((item) => item.src)).toEqual(['con.mp4']);
  });

  it('un espacio "none" o desconocido no entrega nada', () => {
    const { appearance } = dataWith({
      media: { opening: [image('a.jpg')], otro: [image('b.jpg')] },
    });
    expect(mediaForSlot(manifest, appearance, 'opening')).toEqual([]);
    expect(mediaForSlot(manifest, appearance, 'otro')).toEqual([]);
    expect(mediaForSlot(manifest, appearance, 'story')).toEqual([]);
  });
});

describe('missingRequiredMedia', () => {
  it('lista los espacios obligatorios vacíos', () => {
    expect(missingRequiredMedia(manifest, dataWith().appearance).map((entry) => entry.id)).toEqual([
      'cover',
    ]);
  });

  it('un video sin póster no llena el espacio; una foto sí', () => {
    const withVideo = dataWith({ media: { cover: [video('a.mp4')] } }).appearance;
    expect(missingRequiredMedia(manifest, withVideo)).toHaveLength(1);
    const withImage = dataWith({ media: { cover: [image('a.jpg')] } }).appearance;
    expect(missingRequiredMedia(manifest, withImage)).toEqual([]);
  });
});

describe('mediaLostOnSwitch', () => {
  const next: Pick<CollectionManifest, 'mediaSlots'> = {
    mediaSlots: [slot({ id: 'cover' }), slot({ id: 'clip', kind: 'video' })],
  };

  it('avisa qué espacios llenos no caben en la colección nueva', () => {
    const { appearance } = dataWith({
      media: {
        cover: [image('a.jpg')],
        story: [image('b.jpg')],
        clip: [image('c.jpg')],
        vacio: [],
      },
    });
    // `cover` se conserva; `story` no existe en la nueva; `clip` solo admite video.
    expect(mediaLostOnSwitch(next, appearance)).toEqual(['story', 'clip']);
  });

  it('sin medios no se pierde nada', () => {
    expect(mediaLostOnSwitch(next, dataWith().appearance)).toEqual([]);
  });
});

describe('mediaLabel', () => {
  it('distingue video, fotos e ilustración', () => {
    expect(mediaLabel(manifest)).toBe('video');
    expect(mediaLabel({ mediaSlots: [slot({ id: 'a' })] })).toBe('photos');
    expect(mediaLabel({ mediaSlots: [slot({ id: 'a', kind: 'none', requirement: 'none' })] })).toBe(
      'illustration',
    );
    expect(mediaLabel({ mediaSlots: [] })).toBe('illustration');
  });
});

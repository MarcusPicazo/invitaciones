import { describe, expect, it } from 'vitest';

import { applyAppearance, resolveSections } from './appearance';
import { parseEventData, type EventDataInput } from './schema';
import type { CollectionManifest } from './types';

type Parts = Pick<CollectionManifest, 'sections' | 'sectionOrder' | 'mediaSlots'>;

const manifest: Parts = {
  sections: [
    { id: 'story', fixed: false },
    { id: 'court', fixed: true },
    { id: 'schedule', fixed: false },
    { id: 'venues', fixed: true },
    { id: 'gifts', fixed: false },
  ],
  sectionOrder: false,
  mediaSlots: [],
};

const base: EventDataInput = {
  type: 'wedding',
  title: { es: 'Lucía & Andrés' },
  date: '2027-10-09',
  time: '17:30',
  timeZone: 'America/Mexico_City',
  locales: ['es'],
  primaryLocale: 'es',
  country: 'MX',
  protagonists: [{ name: 'Lucía' }, { name: 'Andrés' }],
  sections: {
    story: {
      enabled: true,
      milestones: [
        { title: { es: 'Uno' } },
        {
          title: { es: 'Dos' },
          photo: { src: '/propia.jpg', width: 800, height: 500 },
        },
        { title: { es: 'Tres' } },
      ],
    },
    schedule: { enabled: true, items: [{ time: '18:00', title: { es: 'Ceremonia' } }] },
    gifts: { enabled: false },
  },
};

const event = (appearance: EventDataInput['appearance']) => parseEventData({ ...base, appearance });

describe('resolveSections', () => {
  it('sin elecciones devuelve el orden del manifiesto, todo visible', () => {
    expect(resolveSections(manifest)).toEqual([
      { id: 'story', fixed: false, visible: true },
      { id: 'court', fixed: true, visible: true },
      { id: 'schedule', fixed: false, visible: true },
      { id: 'venues', fixed: true, visible: true },
      { id: 'gifts', fixed: false, visible: true },
    ]);
  });

  it('oculta lo que el evento apaga, pero nunca una sección fija', () => {
    const resolved = resolveSections(manifest, [
      { id: 'schedule', visible: false },
      { id: 'court', visible: false },
    ]);
    expect(resolved.find((section) => section.id === 'schedule')?.visible).toBe(false);
    expect(resolved.find((section) => section.id === 'court')?.visible).toBe(true);
  });

  it('si la colección no respeta el orden, manda el del manifiesto', () => {
    const resolved = resolveSections(manifest, [
      { id: 'gifts', visible: true },
      { id: 'story', visible: true },
    ]);
    expect(resolved.map((section) => section.id)).toEqual([
      'story',
      'court',
      'schedule',
      'venues',
      'gifts',
    ]);
  });

  it('si la respeta, manda el del evento y lo no mencionado queda junto a su vecina', () => {
    const ordered = { ...manifest, sectionOrder: true };
    const resolved = resolveSections(ordered, [
      { id: 'gifts', visible: true },
      { id: 'story', visible: false },
      { id: 'desconocida', visible: true },
    ]);
    expect(resolved.map((section) => section.id)).toEqual([
      'gifts',
      'story',
      'court',
      'schedule',
      'venues',
    ]);
    expect(resolved.find((section) => section.id === 'story')?.visible).toBe(false);
  });
});

describe('applyAppearance', () => {
  it('sin nada que aplicar devuelve el mismo objeto', () => {
    const data = event(undefined);
    expect(applyAppearance(data, manifest)).toBe(data);
    const withPalette = event({ palette: 'salvia', fontPair: 'editorial', motion: 'suave' });
    expect(applyAppearance(withPalette, manifest)).toBe(withPalette);
  });

  it('devuelve el mismo objeto si lo que se oculta ya estaba apagado o todo es visible', () => {
    const data = event({
      sections: [
        { id: 'gifts', visible: false },
        { id: 'story', visible: true },
      ],
    });
    expect(applyAppearance(data, manifest)).toBe(data);
  });

  it('apaga las secciones que el evento oculta, sin tocar las demás ni el original', () => {
    const data = event({ sections: [{ id: 'schedule', visible: false }] });
    const applied = applyAppearance(data, manifest);
    expect(applied).not.toBe(data);
    expect(applied.sections.schedule.enabled).toBe(false);
    expect(applied.sections.schedule.items).toBe(data.sections.schedule.items);
    expect(applied.sections.story).toBe(data.sections.story);
    expect(data.sections.schedule.enabled).toBe(true);
  });

  it('no apaga una sección fija ni una que la colección no declara', () => {
    const fixedStory = {
      ...manifest,
      sections: [{ id: 'story', fixed: true }],
    };
    const data = event({
      sections: [
        { id: 'story', visible: false },
        { id: 'schedule', visible: false },
      ],
    });
    expect(applyAppearance(data, fixedStory)).toBe(data);
  });

  it('ignora secciones propias de la colección que no existen en el esquema', () => {
    const custom = { ...manifest, sections: [{ id: 'travel', fixed: false }] };
    const data = event({ sections: [{ id: 'travel', visible: false }] });
    expect(applyAppearance(data, custom)).toBe(data);
  });

  it('reparte las fotos del espacio de la historia entre los momentos sin foto', () => {
    const withSlot: Parts = {
      ...manifest,
      mediaSlots: [
        {
          id: 'story',
          piece: 'site',
          section: 'story',
          kind: 'image',
          requirement: 'optional',
          max: 12,
          fills: 'storyMilestones',
          label: { es: 'Fotos', en: 'Photos' },
        },
      ],
    };
    const data = event({
      media: {
        story: [
          { kind: 'image', src: '/a.jpg', width: 1600, height: 1000, alt: { es: 'A' } },
          // Sin medidas no se puede pintar sin saltos: se omite.
          { kind: 'image', src: '/sin-medidas.jpg' },
          { kind: 'image', src: '/b.jpg', width: 1600, height: 1000 },
          { kind: 'image', src: '/sobra.jpg', width: 1600, height: 1000 },
        ],
      },
    });
    const applied = applyAppearance(data, withSlot);
    expect(applied.sections.story.milestones.map((milestone) => milestone.photo?.src)).toEqual([
      '/a.jpg',
      '/propia.jpg',
      '/b.jpg',
    ]);
    expect(applied.sections.story.milestones[0]?.photo).toEqual({
      src: '/a.jpg',
      width: 1600,
      height: 1000,
      alt: { es: 'A' },
    });
    // Sin ese espacio en el manifiesto, las fotos no se reparten.
    expect(applyAppearance(data, manifest)).toBe(data);
  });
});

describe('esquema de apariencia', () => {
  it('un evento de antes sigue siendo válido y recibe los valores por defecto', () => {
    const old = parseEventData({ ...base, appearance: { palette: 'atardecer' } });
    expect(old.appearance).toEqual({ palette: 'atardecer', sections: [], media: {}, photos: [] });
    expect(parseEventData(base).appearance).toEqual({ sections: [], media: {}, photos: [] });
    expect(old.version).toBe(1);
  });

  it('acepta todo lo nuevo', () => {
    const data = event({
      palette: 'salvia',
      customAccent: '#1F6FEB',
      fontPair: 'romantica',
      intro: 'velo',
      motion: 'suave',
      sections: [{ id: 'dressCode', visible: false }, { id: 'story' }],
      media: {
        cover: [
          {
            kind: 'video',
            src: 'blob:http://localhost/1',
            poster: '/poster.jpg',
            focal: { x: 0.5, y: 0.2 },
            durationSeconds: 12,
          },
        ],
        voices: [{ kind: 'audio', src: '/voz.mp3', durationSeconds: 20 }],
      },
      music: { src: '/vals.mp3', title: 'Vals' },
    });
    expect(data.appearance.sections).toEqual([
      { id: 'dressCode', visible: false },
      { id: 'story', visible: true },
    ]);
    expect(data.appearance.media.cover?.[0]?.focal).toEqual({ x: 0.5, y: 0.2 });
  });

  it('rechaza valores fuera de contrato', () => {
    expect(() => event({ customAccent: 'azul' })).toThrow();
    expect(() => event({ motion: 'turbo' as never })).toThrow();
    expect(() =>
      event({ media: { cover: [{ kind: 'image', src: '/a.jpg', focal: { x: 2, y: 0 } }] } }),
    ).toThrow();
    expect(() => event({ media: { cover: [{ kind: 'gif' as never, src: '/a.gif' }] } })).toThrow();
    expect(() =>
      event({
        sections: [
          { id: 'story', visible: true },
          { id: 'story', visible: false },
        ],
      }),
    ).toThrow();
  });
});

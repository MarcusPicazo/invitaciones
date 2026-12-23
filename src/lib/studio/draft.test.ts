import { describe, expect, it } from 'vitest';

import { manifest as contraluz } from '@/collections/contraluz/manifest';
import { sample as contraluzSample } from '@/collections/contraluz/sample-data';
import { manifest as quinceVueltas } from '@/collections/quince-vueltas/manifest';
import { sample as quinceSample } from '@/collections/quince-vueltas/sample-data';
import { parseEventData, type EventData, type MediaItem } from '@/collections/_contract/schema';
import type { CollectionManifest } from '@/collections/_contract/types';

import {
  checklist,
  contentChanged,
  createDraft,
  isReadyToPublish,
  keepLocalMedia,
  localMediaKeys,
  parseDraft,
  parseDraftJson,
  pickSampleGuest,
  portableDraft,
  serializeDraft,
  stripLocalMedia,
  switchCollection,
  UNSAVED_DRAFT_ID,
  withResolvedMedia,
  type DraftSeed,
} from './draft';
import { DRAFT_VERSION, type StudioDraft } from './types';

const NOW = new Date('2026-12-23T12:00:00.000Z');

const seed = (
  collection: 'contraluz' | 'quince-vueltas',
  sample: typeof contraluzSample,
): DraftSeed => {
  const data = parseEventData(sample.data);
  return { collection, data, guest: pickSampleGuest(sample.guests, data.primaryLocale) };
};

const contraluzSeed = seed('contraluz', contraluzSample);
const quinceSeed = seed('quince-vueltas', quinceSample);

const draftOf = (base: DraftSeed, patch: Partial<StudioDraft> = {}): StudioDraft => ({
  ...createDraft(base, { id: 'd-prueba', now: NOW }),
  ...patch,
});

const withAppearance = (data: EventData, patch: Partial<EventData['appearance']>): EventData => ({
  ...data,
  appearance: { ...data.appearance, ...patch },
});

const photo = (src: string): MediaItem => ({ kind: 'image', src, width: 1200, height: 1500 });

/** Colección inventada con espacios de medios, para probar lo que hoy ninguna tiene. */
const withSlots = (
  base: CollectionManifest,
  mediaSlots: CollectionManifest['mediaSlots'],
): CollectionManifest => ({ ...base, mediaSlots });

const coverSlot: CollectionManifest['mediaSlots'][number] = {
  id: 'cover',
  piece: 'site',
  section: 'hero',
  kind: 'image',
  requirement: 'required',
  label: { es: 'Foto de portada', en: 'Cover photo' },
};

describe('createDraft', () => {
  it('sin id ni fecha es determinista (primer render igual en servidor y navegador)', () => {
    const a = createDraft(contraluzSeed);
    const b = createDraft(contraluzSeed);
    expect(a).toEqual(b);
    expect(a.id).toBe(UNSAVED_DRAFT_ID);
    expect(a.version).toBe(DRAFT_VERSION);
    expect(a.fromSample).toBe(true);
  });

  it('elige de invitado de muestra al primero que habla el idioma principal', () => {
    expect(contraluzSeed.guest).toEqual({ name: 'Familia Rodríguez', passes: 4 });
    expect(pickSampleGuest([], 'es')).toEqual({ name: '', passes: 2 });
    expect(
      pickSampleGuest(
        [
          { id: 'a', name: 'Ana', passes: 1, locale: 'es' },
          { id: 'b', name: 'Bob', passes: 3, locale: 'en' },
        ],
        'en',
      ),
    ).toEqual({ name: 'Bob', passes: 3 });
  });
});

describe('contentChanged', () => {
  it('ignora los cambios de apariencia y detecta los de contenido', () => {
    const data = contraluzSeed.data;
    expect(contentChanged(data, data)).toBe(false);
    expect(contentChanged(data, withAppearance(data, { palette: 'salvia' }))).toBe(false);
    expect(contentChanged(data, { ...data, date: '2028-01-01' })).toBe(true);
  });
});

describe('switchCollection', () => {
  it('conserva los datos y deja en su valor por defecto lo que la colección nueva no admite', () => {
    const data = withAppearance(contraluzSeed.data, {
      palette: 'atardecer',
      fontPair: 'editorial',
      intro: 'amanecer',
      sections: [
        { id: 'story', visible: false },
        { id: 'no-existe', visible: false },
      ],
    });
    const draft = draftOf(contraluzSeed, { data, fromSample: false });
    const { draft: next, lostMedia } = switchCollection(draft, quinceVueltas, { now: NOW });

    expect(lostMedia).toEqual([]);
    expect(next.collection).toBe('quince-vueltas');
    expect(next.id).toBe(draft.id);
    // Los datos del anfitrión siguen ahí.
    expect(next.data.title).toEqual(data.title);
    expect(next.data.venues).toEqual(data.venues);
    expect(next.guest).toEqual(draft.guest);
    // Lo que no existe en la colección nueva cae a su valor por defecto.
    expect(next.data.appearance.palette).toBe(quinceVueltas.defaultPalette);
    expect(next.data.appearance.fontPair).toBe(quinceVueltas.defaultFontPair);
    expect(next.data.appearance.intro).toBe(quinceVueltas.defaultIntro);
    expect(quinceVueltas.eventTypes).toContain(next.data.type);
    expect(next.data.appearance.sections.map((section) => section.id)).not.toContain('no-existe');
    expect(() => parseEventData(next.data)).not.toThrow();
  });

  it('conserva la paleta si la colección nueva también la ofrece', () => {
    const shared = contraluz.libraryPalettes.find((id) =>
      quinceVueltas.libraryPalettes.includes(id),
    );
    const own = contraluz.libraryPalettes[0];
    const draft = draftOf(contraluzSeed, {
      fromSample: false,
      data: withAppearance(contraluzSeed.data, { palette: shared ?? own }),
    });
    const next = switchCollection(draft, quinceVueltas, { now: NOW }).draft;
    expect(next.data.appearance.palette).toBe(shared ?? quinceVueltas.defaultPalette);
  });

  it('conserva los medios compatibles y dice cuáles espacios se pierden', () => {
    const from = withSlots(contraluz, [
      coverSlot,
      { ...coverSlot, id: 'story', requirement: 'optional', max: 3 },
    ]);
    const to = withSlots(quinceVueltas, [coverSlot]);
    const data = withAppearance(contraluzSeed.data, {
      media: { cover: [photo('idb:a')], story: [photo('idb:b'), photo('idb:c')] },
    });
    expect(from.mediaSlots).toHaveLength(2);
    const draft = draftOf(contraluzSeed, { data, fromSample: false });
    const { draft: next, lostMedia } = switchCollection(draft, to, { now: NOW });

    expect(lostMedia).toEqual(['story']);
    expect(next.data.appearance.media).toEqual({ cover: [photo('idb:a')] });
  });

  it('con datos de ejemplo sin tocar usa el ejemplo de la colección nueva', () => {
    const draft = draftOf(contraluzSeed);
    const next = switchCollection(draft, quinceVueltas, { sample: quinceSeed, now: NOW }).draft;
    expect(next.data.title).toEqual(quinceSeed.data.title);
    expect(next.data.type).toBe(quinceSeed.data.type);
    expect(next.guest).toEqual(quinceSeed.guest);
    expect(next.fromSample).toBe(true);
    expect(next.updatedAt).toBe(NOW.toISOString());
  });

  it('con datos propios no los cambia aunque haya ejemplo de la colección nueva', () => {
    const data = { ...contraluzSeed.data, title: { es: 'Ana & Luis' } };
    const draft = draftOf(contraluzSeed, { data, fromSample: false });
    const next = switchCollection(draft, quinceVueltas, { sample: quinceSeed, now: NOW }).draft;
    expect(next.data.title).toEqual({ es: 'Ana & Luis' });
    expect(next.fromSample).toBe(false);
  });
});

describe('parseDraft', () => {
  const draft = draftOf(contraluzSeed);

  it('acepta un borrador exportado y lo devuelve igual', () => {
    const parsed = parseDraftJson(serializeDraft(draft));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.draft).toEqual(portableDraft(draft));
  });

  it('distingue texto que no es JSON, forma inválida y versión distinta', () => {
    expect(parseDraftJson('esto no es json')).toEqual({ ok: false, error: 'not-json' });
    expect(parseDraftJson('[]')).toEqual({ ok: false, error: 'invalid' });
    expect(parseDraft(null)).toEqual({ ok: false, error: 'invalid' });
    expect(parseDraft({ ...draft, version: 99 })).toEqual({ ok: false, error: 'version' });
    expect(parseDraft({ ...draft, collection: 'no-existe' })).toEqual({
      ok: false,
      error: 'invalid',
    });
    expect(parseDraft({ ...draft, data: { ...draft.data, date: 'mañana' } })).toEqual({
      ok: false,
      error: 'invalid',
    });
    expect(parseDraft({ ...draft, guest: { name: 'Ana', passes: 0 } })).toEqual({
      ok: false,
      error: 'invalid',
    });
  });

  it('normaliza los datos al leerlos', () => {
    const messy = { ...draft, data: { ...draft.data, protagonists: [{ name: '  Sofía  ' }] } };
    const parsed = parseDraft(messy);
    expect(parsed.ok && parsed.draft.data.protagonists[0]?.name).toBe('Sofía');
  });
});

describe('medios locales', () => {
  const data = withAppearance(contraluzSeed.data, {
    media: {
      cover: [photo('idb:foto'), photo('https://ejemplo.mx/foto.jpg')],
      clip: [{ kind: 'video', src: 'idb:video', poster: 'idb:poster' }],
    },
    music: { src: 'idb:cancion', title: 'Nuestra canción' },
  });

  it('lista las claves de IndexedDB que usa un evento', () => {
    expect(localMediaKeys(data).sort()).toEqual(['cancion', 'foto', 'poster', 'video']);
  });

  it('al exportar no viajan los medios locales', () => {
    const stripped = stripLocalMedia(data);
    expect(stripped.appearance.media).toEqual({ cover: [photo('https://ejemplo.mx/foto.jpg')] });
    expect(stripped.appearance.music).toEqual({ title: 'Nuestra canción' });
    expect(localMediaKeys(stripped)).toEqual([]);
    expect(serializeDraft(draftOf(contraluzSeed, { data }))).not.toContain('idb:');
  });

  it('resuelve las direcciones locales y omite lo que aún no carga', () => {
    const urls: Record<string, string> = { foto: 'blob:foto', video: 'blob:video' };
    const resolved = withResolvedMedia(data, (key) => urls[key]);
    expect(resolved.appearance.media.cover).toEqual([
      photo('blob:foto'),
      photo('https://ejemplo.mx/foto.jpg'),
    ]);
    // El video ya cargó pero su póster no: va sin póster (y la pieza no lo pinta todavía).
    expect(resolved.appearance.media.clip).toEqual([{ kind: 'video', src: 'blob:video' }]);
    expect(resolved.appearance.music?.src).toBeUndefined();
    // Sin medios locales devuelve el mismo objeto: no hay nada que rehacer.
    expect(withResolvedMedia(contraluzSeed.data, () => null)).toBe(contraluzSeed.data);
  });

  it('al importar el mismo borrador conserva las fotos que ya están en el navegador', () => {
    const incoming = stripLocalMedia(data);
    const kept = keepLocalMedia(
      withAppearance(incoming, { media: {} }),
      withAppearance(data, { media: { hero: [photo('idb:hero')] } }),
    );
    expect(kept.appearance.media).toEqual({ hero: [photo('idb:hero')] });
    expect(keepLocalMedia(incoming, data).appearance.music?.src).toBe('idb:cancion');
  });
});

describe('checklist', () => {
  const own = (patch: Partial<EventData> = {}, appearance: Partial<EventData['appearance']> = {}) =>
    draftOf(contraluzSeed, {
      fromSample: false,
      data: withAppearance({ ...contraluzSeed.data, ...patch }, appearance),
    });
  const ids = (draft: StudioDraft, manifest: CollectionManifest = contraluz) =>
    checklist(draft, manifest, { now: NOW, locale: 'es' }).map((item) => item.id);

  it('con datos propios y completos no queda nada que impida publicar', () => {
    const items = checklist(own(), contraluz, { now: NOW });
    expect(items.filter((item) => item.blocking)).toEqual([]);
    expect(isReadyToPublish(items)).toBe(true);
  });

  it('los datos de ejemplo no se publican', () => {
    const items = checklist(draftOf(contraluzSeed), contraluz, { now: NOW });
    expect(items).toContainEqual({
      id: 'field:sample',
      kind: 'required-field',
      step: 'details',
      detail: 'sample',
      blocking: true,
    });
    expect(isReadyToPublish(items)).toBe(false);
  });

  it('avisa de fecha pasada, falta de lugares y fecha límite posterior al evento', () => {
    expect(ids(own({ date: '2026-12-22' }))).toContain('field:date');
    expect(ids(own({ date: '2026-12-23' }))).not.toContain('field:date');
    expect(
      ids(
        own({
          venues: [],
          sections: {
            ...contraluzSeed.data.sections,
            schedule: { enabled: false, items: [] },
          },
        }),
      ),
    ).toContain('field:venues');
    expect(
      ids(own({ rsvp: { ...contraluzSeed.data.rsvp, enabled: true, deadline: '2027-05-01' } })),
    ).toContain('field:rsvpDeadline');
  });

  it('pide llenar los espacios de medios obligatorios, con su nombre', () => {
    const manifest = withSlots(contraluz, [coverSlot]);
    const items = checklist(own(), manifest, { now: NOW, locale: 'en' });
    expect(items).toContainEqual({
      id: 'media:cover',
      kind: 'required-media',
      step: 'media',
      detail: 'Cover photo',
      blocking: true,
    });
    expect(ids(own({}, { media: { cover: [photo('idb:a')] } }), manifest)).not.toContain(
      'media:cover',
    );
  });

  it('revisa el contraste de "Mi color" y propone uno que sí se distingue', () => {
    const palette = contraluz.libraryPalettes[0];
    // Un color casi igual al fondo oscuro de la colección.
    const hidden = checklist(own({}, { palette, customAccent: '#0D1323' }), contraluz, {
      now: NOW,
    }).find((item) => item.kind === 'contrast');
    expect(hidden).toMatchObject({ step: 'palette', blocking: true });
    expect(hidden?.detail).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(ids(own({}, { palette, customAccent: '#FFD166' }))).not.toContain(
      'contrast:customAccent',
    );
  });

  it('las traducciones que faltan son una sugerencia, no un bloqueo', () => {
    const draft = own({ title: { es: 'Sofía & Mateo' } });
    const item = checklist(draft, contraluz, { now: NOW }).find(
      (candidate) => candidate.kind === 'translation',
    );
    expect(item).toEqual({
      id: 'translation:en',
      kind: 'translation',
      step: 'languages',
      detail: '1',
      blocking: false,
    });
    // Con un solo idioma no hay nada que traducir.
    expect(ids(own({ title: { es: 'Sofía & Mateo' }, locales: ['es'] }))).not.toContain(
      'translation:en',
    );
  });
});

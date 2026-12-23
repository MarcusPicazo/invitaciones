import { z } from 'zod';

import {
  collectionPaletteIds,
  mediaForSlot,
  mediaLostOnSwitch,
  missingRequiredMedia,
  resolveAppearance,
} from '@/collections/_contract/appearance';
import { checkCustomAccent, getLibraryPalette, isHex } from '@/collections/_contract/palettes';
import { isCollectionSlug, type CollectionSlug } from '@/collections/_contract/registry';
import { eventDataSchema, type EventData, type MediaItem } from '@/collections/_contract/schema';
import type { CollectionManifest, SampleGuest } from '@/collections/_contract/types';
import type { Locale } from '@/i18n/locales';

import { collectLocalizedTexts } from './localized';
import {
  DRAFT_VERSION,
  type ChecklistItem,
  type DraftGuest,
  type ImportResult,
  type StudioDraft,
} from './types';

/**
 * Lógica pura del borrador del Estudio: crearlo desde los datos de ejemplo,
 * cambiarlo de colección, validar uno importado y armar la lista de pendientes.
 * Sin DOM ni almacenamiento: lo usan el proveedor de estado y las pruebas.
 */

// ── Medios locales ──────────────────────────────────────────────────────────

/** Prefijo de los medios que viven en IndexedDB: `idb:<clave>`. */
export const LOCAL_MEDIA_PREFIX = 'idb:';

export function isLocalMedia(src: string | undefined | null): src is string {
  return typeof src === 'string' && src.startsWith(LOCAL_MEDIA_PREFIX);
}

/** Clave de IndexedDB de un `src` local. Vacía si no es local. */
export function localMediaKey(src: string | undefined | null): string {
  return isLocalMedia(src) ? src.slice(LOCAL_MEDIA_PREFIX.length) : '';
}

export const localMediaSrc = (key: string): string => `${LOCAL_MEDIA_PREFIX}${key}`;

/** Claves de IndexedDB que usa un medio (el archivo y, en los videos, su póster). */
export function mediaItemKeys(item: Pick<MediaItem, 'src' | 'poster'>): string[] {
  return [localMediaKey(item.src), localMediaKey(item.poster)].filter(Boolean);
}

/** Todas las claves de IndexedDB a las que apunta un evento (medios y música). */
export function localMediaKeys(data: EventData): string[] {
  const keys = Object.values(data.appearance.media).flatMap((items) =>
    items.flatMap(mediaItemKeys),
  );
  const music = localMediaKey(data.appearance.music?.src);
  return [...new Set(music ? [...keys, music] : keys)];
}

/**
 * Quita del evento lo que solo existe en este navegador (fotos, videos y música
 * guardados en IndexedDB). Es lo que viaja al exportar o compartir el borrador.
 */
export function stripLocalMedia(data: EventData): EventData {
  const media: EventData['appearance']['media'] = {};
  for (const [slotId, items] of Object.entries(data.appearance.media)) {
    const kept = items
      .filter((item) => !isLocalMedia(item.src))
      .map((item) => (isLocalMedia(item.poster) ? { ...item, poster: undefined } : item));
    if (kept.length > 0) media[slotId] = kept;
  }
  const music = data.appearance.music;
  return {
    ...data,
    appearance: {
      ...data.appearance,
      media,
      music: music && isLocalMedia(music.src) ? { ...music, src: undefined } : music,
    },
  };
}

/**
 * Copia a `incoming` los medios locales de `current` en los espacios que
 * `incoming` trae vacíos (y la música). Sirve al importar el archivo de un
 * borrador que ya vive en este navegador: el archivo no trae fotos, pero las
 * que están aquí no tienen por qué perderse.
 */
export function keepLocalMedia(incoming: EventData, current: EventData): EventData {
  const media = { ...incoming.appearance.media };
  for (const [slotId, items] of Object.entries(current.appearance.media)) {
    const local = items.filter((item) => isLocalMedia(item.src));
    if (local.length > 0 && !(media[slotId]?.length ?? 0)) media[slotId] = local;
  }
  const music = incoming.appearance.music;
  const currentMusic = current.appearance.music;
  return {
    ...incoming,
    appearance: {
      ...incoming.appearance,
      media,
      music:
        !music?.src && isLocalMedia(currentMusic?.src)
          ? { ...music, src: currentMusic.src }
          : music,
    },
  };
}

/**
 * Evento listo para pintar: cada `idb:<clave>` cambia por la dirección que da
 * `lookup` (una `blob:`). Lo que todavía no carga se omite, y la colección
 * pinta ahí su propio arte mientras tanto.
 */
export function withResolvedMedia(
  data: EventData,
  lookup: (key: string) => string | null | undefined,
): EventData {
  const resolve = (src: string | undefined): string | undefined =>
    isLocalMedia(src) ? (lookup(localMediaKey(src)) ?? undefined) : src;
  const hasLocal = localMediaKeys(data).length > 0;
  if (!hasLocal) return data;

  const media: EventData['appearance']['media'] = {};
  for (const [slotId, items] of Object.entries(data.appearance.media)) {
    media[slotId] = items.flatMap((item) => {
      const src = resolve(item.src);
      return src ? [{ ...item, src, poster: resolve(item.poster) }] : [];
    });
  }
  const music = data.appearance.music;
  return {
    ...data,
    appearance: {
      ...data.appearance,
      media,
      music: music ? { ...music, src: resolve(music.src) } : music,
    },
  };
}

// ── Crear ───────────────────────────────────────────────────────────────────

/** Lo que hace falta para empezar un borrador: una colección y sus datos de ejemplo. */
export interface DraftSeed {
  collection: CollectionSlug;
  data: EventData;
  guest: DraftGuest;
}

/** Fecha fija del borrador que pinta el servidor: así servidor y navegador coinciden. */
const EPOCH = '1970-01-01T00:00:00.000Z';
/** Id del borrador antes de leer el navegador. Nunca se guarda con este id. */
export const UNSAVED_DRAFT_ID = 'nuevo';

export function newDraftId(): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  return `d-${random}`;
}

/** Invitado de muestra: el primero de los de ejemplo que habla el idioma principal. */
export function pickSampleGuest(guests: readonly SampleGuest[], primaryLocale: Locale): DraftGuest {
  const guest =
    guests.find((candidate) => (candidate.locale ?? primaryLocale) === primaryLocale) ?? guests[0];
  return { name: guest?.name ?? '', passes: guest?.passes ?? 2 };
}

/**
 * Borrador nuevo con los datos de ejemplo de una colección. Sin `id` ni `now`
 * es determinista: sirve para el primer render, igual en servidor y navegador.
 */
export function createDraft(
  seed: DraftSeed,
  options: { id?: string; now?: Date } = {},
): StudioDraft {
  const stamp = options.now ? options.now.toISOString() : EPOCH;
  return {
    version: DRAFT_VERSION,
    id: options.id ?? UNSAVED_DRAFT_ID,
    collection: seed.collection,
    data: seed.data,
    guest: seed.guest,
    createdAt: stamp,
    updatedAt: stamp,
    fromSample: true,
  };
}

/** `true` si lo que cambió va más allá de la apariencia (o sea, el anfitrión escribió datos). */
export function contentChanged(before: EventData, after: EventData): boolean {
  if (before === after) return false;
  const content = ({ appearance: _appearance, ...rest }: EventData) => JSON.stringify(rest);
  return content(before) !== content(after);
}

// ── Cambiar de colección ────────────────────────────────────────────────────

export interface SwitchResult {
  draft: StudioDraft;
  /** Ids de los espacios de medios que tenían archivos y se pierden. */
  lostMedia: string[];
}

/** Medios del evento que caben en los espacios de la colección nueva. */
function compatibleMedia(
  next: Pick<CollectionManifest, 'mediaSlots'>,
  appearance: Pick<EventData['appearance'], 'media'>,
): EventData['appearance']['media'] {
  const media: EventData['appearance']['media'] = {};
  for (const slotId of Object.keys(appearance.media)) {
    const kept = mediaForSlot(next, appearance, slotId);
    if (kept.length > 0) media[slotId] = kept;
  }
  return media;
}

/**
 * Cambia el borrador de colección conservando los datos del evento y los medios
 * compatibles. Lo que la colección nueva no admite (paleta, tipografía,
 * apertura, nivel de movimiento, orden de secciones, tipo de evento) cae a su
 * valor por defecto.
 *
 * Si el borrador sigue con los datos de ejemplo y se pasa `sample`, se usan los
 * datos de ejemplo de la colección nueva (nadie quiere ver la boda de muestra
 * dentro de un diseño de XV años); los medios que el anfitrión ya subió y la
 * música se conservan igual.
 */
export function switchCollection(
  draft: StudioDraft,
  next: CollectionManifest,
  options: { sample?: Pick<DraftSeed, 'data' | 'guest'>; now?: Date } = {},
): SwitchResult {
  const current = draft.data.appearance;
  const lostMedia = mediaLostOnSwitch(next, current);
  const media = compatibleMedia(next, current);
  const updatedAt = (options.now ?? new Date()).toISOString();
  const collection = next.slug as CollectionSlug;

  if (draft.fromSample && options.sample) {
    const sample = options.sample;
    return {
      lostMedia,
      draft: {
        ...draft,
        collection,
        guest: sample.guest,
        updatedAt,
        data: {
          ...sample.data,
          appearance: {
            ...sample.data.appearance,
            media: { ...sample.data.appearance.media, ...media },
            music: current.music ?? sample.data.appearance.music,
          },
        },
      },
    };
  }

  const resolved = resolveAppearance(next, current);
  const sectionIds = new Set(
    next.sections.filter((section) => !section.fixed).map((section) => section.id),
  );
  const type = next.eventTypes.includes(draft.data.type) ? draft.data.type : next.eventTypes[0];

  return {
    lostMedia,
    draft: {
      ...draft,
      collection,
      updatedAt,
      data: {
        ...draft.data,
        type: type ?? draft.data.type,
        appearance: {
          ...current,
          palette: resolved.paletteId,
          customAccent: resolved.customAccent,
          fontPair: resolved.fontPairId,
          intro: resolved.intro,
          motion: next.motionLevels.includes(current.motion)
            ? current.motion
            : (next.motionLevels[0] ?? 'minimo'),
          sections: current.sections.filter((section) => sectionIds.has(section.id)),
          media,
        },
      },
    },
  };
}

// ── Validar un borrador guardado o importado ────────────────────────────────

const guestSchema = z.object({
  name: z.string().max(120),
  passes: z.number().int().min(1).max(20),
});

export const draftSchema = z.object({
  version: z.literal(DRAFT_VERSION),
  id: z
    .string()
    .min(1)
    .max(80)
    .regex(/^[\w-]+$/),
  collection: z.string().refine(isCollectionSlug, 'Colección desconocida'),
  data: eventDataSchema,
  guest: guestSchema,
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  fromSample: z.boolean().optional(),
});

export type ParseDraftResult =
  | { ok: true; draft: StudioDraft }
  | { ok: false; error: Extract<ImportResult, { ok: false }>['error'] };

/**
 * Valida y normaliza un borrador que viene de fuera (archivo importado, enlace
 * de vista previa, `localStorage`). Nunca lanza: devuelve el motivo del rechazo.
 */
export function parseDraft(input: unknown): ParseDraftResult {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ok: false, error: 'invalid' };
  }
  const version = (input as { version?: unknown }).version;
  // Un borrador de otra versión no es "inválido": es de otra época del Estudio.
  if (typeof version === 'number' && version !== DRAFT_VERSION) {
    return { ok: false, error: 'version' };
  }
  const parsed = draftSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid' };
  return {
    ok: true,
    draft: { ...parsed.data, collection: parsed.data.collection as CollectionSlug },
  };
}

export function parseDraftJson(json: string): ParseDraftResult {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { ok: false, error: 'not-json' };
  }
  return parseDraft(value);
}

/**
 * Borrador listo para salir del navegador (archivo o enlace): datos
 * normalizados y sin los medios locales, que no viajan.
 */
export function portableDraft(draft: StudioDraft): StudioDraft {
  const data = eventDataSchema.safeParse(draft.data);
  return { ...draft, data: stripLocalMedia(data.success ? data.data : draft.data) };
}

/** Texto JSON del borrador para "Exportar". */
export function serializeDraft(draft: StudioDraft): string {
  return `${JSON.stringify(portableDraft(draft), null, 2)}\n`;
}

// ── Pendientes para publicar ────────────────────────────────────────────────

/** Fecha de hoy (AAAA-MM-DD) en la zona horaria del evento. */
function todayIn(timeZone: string, now: Date): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

/**
 * Lo que falta para publicar. Los `blocking` impiden publicar; los demás son
 * sugerencias. `detail` lleva el dato con el que la interfaz arma el texto.
 *
 * @param locale Idioma en el que se nombra cada espacio de medios.
 */
export function checklist(
  draft: StudioDraft,
  manifest: CollectionManifest,
  options: { locale?: Locale; now?: Date } = {},
): ChecklistItem[] {
  const { data } = draft;
  const locale = options.locale ?? data.primaryLocale;
  const now = options.now ?? new Date();
  const items: ChecklistItem[] = [];

  // Datos: los de ejemplo no se publican.
  if (draft.fromSample) {
    items.push({
      id: 'field:sample',
      kind: 'required-field',
      step: 'details',
      detail: 'sample',
      blocking: true,
    });
  }
  if (data.date < todayIn(data.timeZone, now)) {
    items.push({
      id: 'field:date',
      kind: 'required-field',
      step: 'details',
      detail: 'date',
      blocking: true,
    });
  }
  if (data.venues.length === 0) {
    items.push({
      id: 'field:venues',
      kind: 'required-field',
      step: 'details',
      detail: 'venues',
      blocking: true,
    });
  }
  if (data.rsvp.enabled && data.rsvp.deadline && data.rsvp.deadline > data.date) {
    items.push({
      id: 'field:rsvpDeadline',
      kind: 'required-field',
      step: 'details',
      detail: 'rsvpDeadline',
      blocking: true,
    });
  }

  // Espacios de medios obligatorios que siguen vacíos.
  for (const slot of missingRequiredMedia(manifest, data.appearance)) {
    items.push({
      id: `media:${slot.id}`,
      kind: 'required-media',
      step: 'media',
      detail: slot.label[locale],
      blocking: true,
    });
  }

  // "Mi color" debe distinguirse del fondo de la colección.
  const accent = data.appearance.customAccent;
  if (manifest.customAccent && isHex(accent)) {
    const wanted = data.appearance.palette;
    const paletteId =
      wanted && collectionPaletteIds(manifest).includes(wanted) ? wanted : manifest.defaultPalette;
    const base = getLibraryPalette(paletteId) ?? getLibraryPalette(manifest.libraryPalettes[0]);
    if (base) {
      const check = checkCustomAccent(accent, base, manifest.tone);
      if (!check.ok) {
        items.push({
          id: 'contrast:customAccent',
          kind: 'contrast',
          step: 'palette',
          detail: check.suggestion,
          blocking: true,
        });
      }
    }
  }

  // Textos sin traducir al segundo idioma: sugerencia, no impide publicar.
  for (const second of data.locales) {
    if (second === data.primaryLocale) continue;
    const missing = collectLocalizedTexts(data).filter(
      (entry) => entry.value[data.primaryLocale]?.trim() && !entry.value[second]?.trim(),
    ).length;
    if (missing > 0) {
      items.push({
        id: `translation:${second}`,
        kind: 'translation',
        step: 'languages',
        detail: String(missing),
        blocking: false,
      });
    }
  }

  return items;
}

/** `true` si nada impide publicar. */
export function isReadyToPublish(items: readonly ChecklistItem[]): boolean {
  return !items.some((item) => item.blocking);
}

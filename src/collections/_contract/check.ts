import { compareMessages, isParityClean } from '@/lib/i18n/message-keys';
import { locales, type Locale } from '@/i18n/locales';

import { collectionPaletteIds, missingRequiredMedia } from './appearance';
import { eventDataSchema, type EventData, type PieceId } from './schema';
import {
  collectionManifestSchema,
  type CollectionManifest,
  type CollectionMessages,
  type CollectionSample,
  type GuestContext,
} from './types';

/**
 * Verificador de colecciones (lo usa `npm run collections:check`).
 *
 * Este archivo tiene las reglas puras: qué se le exige a un manifiesto, a los
 * datos de ejemplo y a los textos, las variantes "difíciles" de los datos con
 * las que se prueba cada pieza, y el presupuesto de peso. La prueba que
 * renderiza las piezas vive en `tests/collections/`.
 */

/** Nombre del archivo de cada pieza dentro de la carpeta de la colección. */
export const PIECE_FILES: Record<PieceId, string> = {
  invitation: 'Invitation',
  site: 'EventSite',
  album: 'Album',
};

/**
 * Peso máximo de una pieza, comprimida con gzip. No cuenta React, Next.js ni
 * GSAP (GSAP se carga después del primer pintado). El JavaScript inicial total
 * de la invitación tiene su propio límite de 200 KB, medido en Playwright.
 */
export const PIECE_BUDGET = {
  jsGzipBytes: 45_000,
  cssGzipBytes: 25_000,
} as const;

/** Textos que nunca deben aparecer en el HTML de una pieza. */
export const FORBIDDEN_OUTPUT = ['undefined', 'NaN', '[object Object]', 'Invalid Date'] as const;

export function checkManifest(manifest: unknown, folder: string): string[] {
  const result = collectionManifestSchema.safeParse(manifest);
  if (!result.success) {
    return result.error.issues.map(
      (issue) => `manifiesto.${issue.path.join('.')}: ${issue.message}`,
    );
  }
  const problems: string[] = [];
  if (folder !== '_template' && result.data.slug !== folder) {
    problems.push(`manifiesto.slug: "${result.data.slug}" no coincide con la carpeta "${folder}"`);
  }
  return problems;
}

export function checkSample(sample: CollectionSample, manifest: CollectionManifest): string[] {
  const problems: string[] = [];
  const result = eventDataSchema.safeParse(sample.data);
  if (!result.success) {
    return result.error.issues.map((issue) => `ejemplo.${issue.path.join('.')}: ${issue.message}`);
  }
  const data = result.data;
  if (!manifest.eventTypes.includes(data.type)) {
    problems.push(`ejemplo.type: "${data.type}" no está en los tipos de evento del manifiesto`);
  }
  for (const locale of locales) {
    if (!data.locales.includes(locale)) {
      problems.push(
        `ejemplo.locales: falta "${locale}" (los datos de ejemplo van en todos los idiomas)`,
      );
    }
  }
  const { appearance } = data;
  if (appearance.palette && !collectionPaletteIds(manifest).includes(appearance.palette)) {
    problems.push(`ejemplo.appearance.palette: "${appearance.palette}" no existe en el manifiesto`);
  }
  if (appearance.fontPair && !manifest.fontPairs.includes(appearance.fontPair)) {
    problems.push(`ejemplo.appearance.fontPair: "${appearance.fontPair}" no está en fontPairs`);
  }
  if (appearance.intro && !manifest.intros.some((intro) => intro.id === appearance.intro)) {
    problems.push(`ejemplo.appearance.intro: "${appearance.intro}" no está en intros`);
  }
  if (!manifest.motionLevels.includes(appearance.motion)) {
    problems.push(
      `ejemplo.appearance.motion: la colección no soporta el nivel "${appearance.motion}"`,
    );
  }
  const sectionIds = new Set(manifest.sections.map((section) => section.id));
  for (const section of appearance.sections) {
    if (!sectionIds.has(section.id)) {
      problems.push(
        `ejemplo.appearance.sections: "${section.id}" no es una sección del manifiesto`,
      );
    }
  }
  const slots = new Map(manifest.mediaSlots.map((slot) => [slot.id, slot]));
  for (const [slotId, items] of Object.entries(appearance.media)) {
    const slot = slots.get(slotId);
    if (!slot) {
      problems.push(
        `ejemplo.appearance.media: "${slotId}" no es un espacio de medios del manifiesto`,
      );
      continue;
    }
    if (slot.kind === 'none' && items.length > 0) {
      problems.push(`ejemplo.appearance.media.${slotId}: ese espacio es solo arte de la colección`);
    }
    if (items.length > (slot.max ?? 1)) {
      problems.push(
        `ejemplo.appearance.media.${slotId}: admite ${slot.max ?? 1} y trae ${items.length}`,
      );
    }
    for (const item of items) {
      const allowed = slot.kind === 'image|video' ? ['image', 'video'] : [slot.kind];
      if (!allowed.includes(item.kind)) {
        problems.push(`ejemplo.appearance.media.${slotId}: no admite "${item.kind}"`);
      }
      if (item.kind === 'video' && !item.poster) {
        problems.push(`ejemplo.appearance.media.${slotId}: todo video lleva póster`);
      }
    }
  }
  // La demo llena los espacios obligatorios con una ilustración de muestra.
  for (const slot of missingRequiredMedia(manifest, appearance)) {
    problems.push(
      `ejemplo.appearance.media.${slot.id}: es obligatorio; la muestra debe llenarlo con una ilustración`,
    );
  }
  if (sample.guests.length === 0) {
    problems.push('ejemplo.guests: se necesita al menos un invitado de ejemplo');
  }
  const ids = new Set<string>();
  for (const guest of sample.guests) {
    if (ids.has(guest.id)) problems.push(`ejemplo.guests: id repetido "${guest.id}"`);
    ids.add(guest.id);
    if (guest.passes < 1) problems.push(`ejemplo.guests: "${guest.id}" necesita al menos un pase`);
  }
  if (!sample.guests.some((guest) => guest.passes === 1)) {
    problems.push('ejemplo.guests: incluye un invitado con 1 pase (prueba el singular)');
  }
  if (!sample.guests.some((guest) => guest.passes > 1)) {
    problems.push('ejemplo.guests: incluye un invitado con varios pases (prueba el plural)');
  }

  // Muestras de los demás tipos de evento: mismas reglas que la principal.
  for (const [type, variant] of Object.entries(sample.variants ?? {})) {
    const where = `ejemplo.variants.${type}`;
    if (type === data.type) {
      problems.push(`${where}: es el tipo de la muestra principal; no necesita variante`);
      continue;
    }
    if (variant.data.type !== type) {
      problems.push(`${where}: sus datos dicen type "${variant.data.type}"`);
    }
    const nested = checkSample(
      { data: variant.data, guests: variant.guests ?? sample.guests },
      manifest,
    );
    problems.push(...nested.map((problem) => problem.replace(/^ejemplo/, where)));
  }
  return problems;
}

export function checkMessages(messages: Record<Locale, CollectionMessages>): string[] {
  const problems: string[] = [];
  const [base, ...others] = locales;
  for (const other of others) {
    const report = compareMessages(messages[base], messages[other]);
    if (isParityClean(report)) continue;
    problems.push(`textos ${base}/${other}: ${JSON.stringify(report)}`);
  }
  return problems;
}

// ── Variantes de datos para probar cada pieza ───────────────────────────────

export const LONG_NAME = 'María Fernanda Guadalupe de los Ángeles';
export const LONG_SECOND_NAME = 'Maximiliano Sebastián Alejandro';
export const LONG_GUEST_NAME = 'Familia Hernández-Villaseñor de la Torre y Montes de Oca';

/** Lo mínimo que un anfitrión puede capturar: todo lo opcional vacío o apagado. */
export function minimalVariant(data: EventData): EventData {
  return eventDataSchema.parse({
    type: data.type,
    title: { [data.primaryLocale]: data.title[data.primaryLocale] },
    date: data.date,
    time: data.time,
    timeZone: data.timeZone,
    locales: [data.primaryLocale],
    primaryLocale: data.primaryLocale,
    country: data.country,
    protagonists: data.protagonists.map((person) => ({ name: person.name })),
    sections: { countdown: { enabled: false }, closing: { enabled: false } },
    rsvp: { enabled: true, askDiet: false, askMessage: false },
  });
}

/** Nombres y textos muy largos: nada debe desbordarse ni cortarse. */
export function longVariant(data: EventData): EventData {
  const longNames = [LONG_NAME, LONG_SECOND_NAME];
  const title = longNames.slice(0, data.protagonists.length).join(' & ');
  return eventDataSchema.parse({
    ...data,
    title: Object.fromEntries(data.locales.map((locale) => [locale, title])),
    protagonists: data.protagonists.map((person, index) => ({
      ...person,
      name: longNames[index] ?? LONG_NAME,
      lastName: 'Fernández de Córdoba y Villaseñor-Montemayor',
    })),
    venues: data.venues.map((venue) => ({
      ...venue,
      name: `${venue.name} de la Santísima Trinidad y Nuestra Señora del Perpetuo Socorro`,
      address: 'Prolongación Avenida de los Insurgentes Sur 12345, Colonia Ampliación Las Águilas',
    })),
  });
}

export const DATA_VARIANTS = {
  sample: (data: EventData) => data,
  minimal: minimalVariant,
  long: longVariant,
} as const;

export type DataVariant = keyof typeof DATA_VARIANTS;

export function isDataVariant(value: unknown): value is DataVariant {
  return typeof value === 'string' && Object.hasOwn(DATA_VARIANTS, value);
}

/** Invitado con el que se prueba cada variante. */
export function variantGuest(variant: DataVariant, sample: CollectionSample): GuestContext {
  const first = sample.guests[0];
  if (variant === 'long') return { name: LONG_GUEST_NAME, passes: 12 };
  if (variant === 'minimal') return { name: first?.name ?? 'Ana', passes: 1 };
  return { name: first?.name ?? 'Ana', passes: first?.passes ?? 2 };
}

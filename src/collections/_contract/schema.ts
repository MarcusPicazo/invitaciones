import { z } from 'zod';

import { locales } from '@/i18n/locales';

import { MOTION_LEVELS } from './motion-level';

/**
 * Esquema común de los datos de un evento (`EventData`).
 *
 * Todas las colecciones reciben exactamente estos datos y los pintan. Por eso un
 * evento puede cambiar de colección, o mezclar piezas de varias, sin volver a
 * capturar nada. Reglas:
 *
 * - Lo que escribe el anfitrión acepta una versión por idioma (`{ es, en }`).
 *   Si falta un idioma se muestra el idioma principal del evento.
 * - Cada sección opcional tiene su interruptor `enabled`.
 * - Los cambios a este esquema deben ser compatibles hacia atrás: campos nuevos
 *   opcionales o con valor por defecto.
 */

/**
 * La etapa 2.5 amplió `appearance` (paleta de biblioteca, "Mi color", par
 * tipográfico, apertura, nivel de movimiento, secciones y medios) sin subir la
 * versión: todo lo nuevo es opcional o tiene valor por defecto, así que los
 * eventos guardados con la versión 1 siguen siendo válidos tal cual.
 */
export const EVENT_DATA_VERSION = 1;

export const EVENT_TYPES = ['wedding', 'quince', 'sweet16', 'graduation', 'other'] as const;
export const VENUE_KINDS = ['religious', 'civil', 'reception', 'other'] as const;
export const GIFT_KINDS = ['registry', 'cash', 'transfer', 'other'] as const;
export const PIECE_IDS = ['invitation', 'site', 'album'] as const;
export const MEDIA_KINDS = ['image', 'video', 'audio'] as const;

const localeSchema = z.enum(locales);

/** Texto corto de una línea (nombres, títulos). */
const line = (max = 160) => z.string().trim().min(1).max(max);
/**
 * Texto del anfitrión con versión por idioma. Nunca es HTML: las piezas lo
 * pintan como texto.
 */
export const localizedTextSchema = z.partialRecord(localeSchema, z.string().trim().max(4000));

const isoDate = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, 'AAAA-MM-DD');
const clockTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'HH:mm (24 horas)');
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Color hexadecimal #RRGGBB');
const httpUrl = z
  .url()
  .max(2000)
  .refine((value) => /^https?:\/\//i.test(value), 'Solo enlaces http(s)');

const timeZoneSchema = z.string().refine((value) => {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}, 'Zona horaria IANA no válida');

export const photoSchema = z.object({
  /** URL o ruta de la imagen ya redimensionada (nunca el original). */
  src: z.string().min(1).max(2000),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: localizedTextSchema.optional(),
  /** Marcador borroso en base64 para mostrar mientras carga. */
  blurDataURL: z.string().max(4000).optional(),
});

/** Id de un espacio de medios o de una sección: letras, números y guiones. */
const slugId = z.string().regex(/^[a-zA-Z][a-zA-Z0-9-]{0,39}$/, 'Id con letras, números y guiones');

/**
 * Foto, video o audio que el cliente puso en un espacio de medios de la
 * colección (`appearance.media.<espacio>`). Guarda lo mismo antes y después de
 * que exista la subida real: una dirección (`src`), su póster y el punto focal.
 */
export const mediaItemSchema = z.object({
  kind: z.enum(MEDIA_KINDS),
  /** Dirección del archivo ya procesado. Mientras no hay servidor, una dirección local del navegador. */
  src: z.string().min(1).max(2000),
  /** Imagen fija de un video: es lo que se ve antes de reproducir y con ahorro de datos. */
  poster: z.string().min(1).max(2000).optional(),
  /** Punto de interés para recortar, de 0 a 1 desde la esquina superior izquierda. */
  focal: z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }).optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  alt: localizedTextSchema.optional(),
  /** Duración de un video o un audio, en segundos. */
  durationSeconds: z.number().positive().max(600).optional(),
});

export const personSchema = z.object({
  name: line(120),
  /** Rol visible, por ejemplo "Padrinos de velación" o "Madre de la novia". */
  role: localizedTextSchema.optional(),
});

export const protagonistSchema = z.object({
  /** Nombre como debe leerse en grande: "Sofía", "Valentina". */
  name: line(60),
  /** Apellidos, opcionales: "Ríos Méndez". */
  lastName: z.string().trim().max(80).optional(),
});

export const venueSchema = z.object({
  id: z.string().min(1).max(40),
  kind: z.enum(VENUE_KINDS),
  name: line(140),
  address: z.string().trim().max(240).optional(),
  time: clockTime.optional(),
  mapUrl: httpUrl.optional(),
  note: localizedTextSchema.optional(),
});

const sectionBase = {
  enabled: z.boolean().default(false),
  /** Título propio de la sección; si falta se usa el de la colección. */
  heading: localizedTextSchema.optional(),
};

const colorSchema = z.object({ hex: hexColor, name: localizedTextSchema.optional() });

const sectionsSchema = z.object({
  countdown: z.object({ enabled: z.boolean().default(true) }).default({ enabled: true }),

  /**
   * Título y nota general de los lugares. Las sedes viven en `venues`: esta
   * sección no tiene interruptor, se pinta cuando hay al menos una sede.
   */
  venues: z
    .object({
      heading: localizedTextSchema.optional(),
      /** Nota para todas las sedes: transporte entre ellas, estacionamiento. */
      note: localizedTextSchema.optional(),
    })
    .default({}),

  story: z
    .object({
      ...sectionBase,
      intro: localizedTextSchema.optional(),
      milestones: z
        .array(
          z.object({
            /** Etiqueta corta: un año ("2019") o una palabra ("Hoy"). */
            label: z.string().trim().max(24).optional(),
            title: localizedTextSchema,
            text: localizedTextSchema.optional(),
            photo: photoSchema.optional(),
          }),
        )
        .max(12)
        .default([]),
    })
    .default({ enabled: false, milestones: [] }),

  schedule: z
    .object({
      ...sectionBase,
      items: z
        .array(
          z.object({
            time: clockTime,
            title: localizedTextSchema,
            detail: localizedTextSchema.optional(),
            venueId: z.string().max(40).optional(),
            /** Momento principal del día (se pinta más grande). */
            highlight: z.boolean().optional(),
            /** Sorpresa: el detalle se revela solo si el invitado lo pide. */
            secret: z.boolean().optional(),
          }),
        )
        .max(24)
        .default([]),
    })
    .default({ enabled: false, items: [] }),

  dressCode: z
    .object({
      ...sectionBase,
      /** Nombre del código: "Formal", "Etiqueta", "Formal de montaña". */
      code: localizedTextSchema.optional(),
      detail: localizedTextSchema.optional(),
      suggestions: z.array(localizedTextSchema).max(8).default([]),
      recommendedColors: z.array(colorSchema).max(8).default([]),
      avoidColors: z.array(colorSchema).max(8).default([]),
    })
    .default({ enabled: false, suggestions: [], recommendedColors: [], avoidColors: [] }),

  gifts: z
    .object({
      ...sectionBase,
      intro: localizedTextSchema.optional(),
      items: z
        .array(
          z.object({
            kind: z.enum(GIFT_KINDS),
            title: localizedTextSchema,
            detail: localizedTextSchema.optional(),
            url: httpUrl.optional(),
          }),
        )
        .max(8)
        .default([]),
    })
    .default({ enabled: false, items: [] }),

  lodging: z
    .object({
      ...sectionBase,
      intro: localizedTextSchema.optional(),
      items: z
        .array(
          z.object({
            name: line(140),
            detail: localizedTextSchema.optional(),
            /** Código de reserva o tarifa especial. */
            code: z.string().trim().max(40).optional(),
            url: httpUrl.optional(),
          }),
        )
        .max(8)
        .default([]),
    })
    .default({ enabled: false, items: [] }),

  /** Notas y preguntas frecuentes, por ejemplo "Solo adultos". */
  notes: z
    .object({
      ...sectionBase,
      items: z
        .array(z.object({ title: localizedTextSchema, text: localizedTextSchema }))
        .max(16)
        .default([]),
    })
    .default({ enabled: false, items: [] }),

  gallery: z
    .object({ ...sectionBase, photos: z.array(photoSchema).max(40).default([]) })
    .default({ enabled: false, photos: [] }),

  /** Música. Nunca se reproduce sola: siempre empieza con un toque del invitado. */
  music: z
    .object({
      ...sectionBase,
      intro: localizedTextSchema.optional(),
      /** Archivo de audio o enlace a la canción. */
      trackUrl: httpUrl.optional(),
      /** Enlace a la lista completa (Spotify, Apple Music, YouTube). */
      playlistUrl: httpUrl.optional(),
      playlist: z
        .array(z.object({ title: line(120), artist: z.string().trim().max(120).optional() }))
        .max(30)
        .default([]),
    })
    .default({ enabled: false, playlist: [] }),

  closing: z
    .object({
      enabled: z.boolean().default(true),
      message: localizedTextSchema.optional(),
      signature: localizedTextSchema.optional(),
    })
    .default({ enabled: true }),
});

export const eventDataSchema = z
  .object({
    version: z.literal(EVENT_DATA_VERSION).default(EVENT_DATA_VERSION),

    // ── Base ────────────────────────────────────────────────────────────────
    type: z.enum(EVENT_TYPES),
    /** Título del evento: "Sofía & Mateo", "XV de Valentina". */
    title: localizedTextSchema,
    /** Fecha y hora locales del evento, en la zona horaria `timeZone`. */
    date: isoDate,
    time: clockTime,
    timeZone: timeZoneSchema,
    /** Idiomas activos (uno o dos). Con dos, las piezas muestran el botón de idioma. */
    locales: z.array(localeSchema).min(1).max(locales.length),
    primaryLocale: localeSchema,
    /** País, código ISO de dos letras ("MX", "US"). */
    country: z.string().regex(/^[A-Z]{2}$/),
    /** Ciudad o región como se muestra: "Valle de Bravo, México". */
    place: localizedTextSchema.optional(),

    // ── Personas ────────────────────────────────────────────────────────────
    /** Boda: dos personas. XV: la quinceañera. */
    protagonists: z.array(protagonistSchema).min(1).max(2),
    parents: z.array(personSchema).max(6).default([]),
    godparents: z.array(personSchema).max(24).default([]),
    damas: z.array(personSchema).max(24).default([]),
    chambelanes: z.array(personSchema).max(24).default([]),

    // ── Lugares ─────────────────────────────────────────────────────────────
    venues: z.array(venueSchema).max(6).default([]),

    // ── Textos del anfitrión para la invitación ─────────────────────────────
    invitation: z
      .object({
        /** Frase corta de entrada: "Nos casamos", "Mis XV años". */
        tagline: localizedTextSchema.optional(),
        /** Mensaje que acompaña a la invitación. */
        message: localizedTextSchema.optional(),
      })
      .default({}),

    // ── Textos del anfitrión para la página del evento ──────────────────────
    site: z
      .object({
        /** Bienvenida corta en la portada: "Aquí está lo necesario para llegar". */
        intro: localizedTextSchema.optional(),
      })
      .default({}),

    // ── Secciones opcionales ────────────────────────────────────────────────
    sections: sectionsSchema.default(sectionsSchema.parse({})),

    // ── Confirmación de asistencia ──────────────────────────────────────────
    rsvp: z
      .object({
        enabled: z.boolean().default(true),
        /** Último día para confirmar. */
        deadline: isoDate.optional(),
        /** Pregunta por restricciones de alimentación. */
        askDiet: z.boolean().default(true),
        /** Permite dejar un mensaje a los anfitriones. */
        askMessage: z.boolean().default(true),
      })
      .default({ enabled: true, askDiet: true, askMessage: true }),

    // ── Apariencia ──────────────────────────────────────────────────────────
    appearance: z
      .object({
        /** Id de una paleta de la biblioteca o de una paleta propia de la colección. */
        palette: z.string().max(40).optional(),
        /**
         * "Mi color": el acento que eligió el cliente. Solo se aplica sobre una
         * paleta de la biblioteca, que pone la tinta y el fondo.
         */
        customAccent: hexColor.optional(),
        /** Id de uno de los pares tipográficos que ofrece la colección. */
        fontPair: z.string().max(40).optional(),
        /** Id de una de las aperturas que ofrece la colección. */
        intro: z.string().max(40).optional(),
        /** Nivel de movimiento que pide el anfitrión. El invitado siempre puede bajarlo. */
        motion: z.enum(MOTION_LEVELS).optional(),
        /**
         * Orden y visibilidad de las secciones de la página del evento. Vacío:
         * el orden y la visibilidad propios de la colección.
         */
        sections: z
          .array(z.object({ id: slugId, visible: z.boolean().default(true) }))
          .max(40)
          .default([]),
        /** Fotos, videos y audios por espacio de medios de la colección. */
        media: z.record(slugId, z.array(mediaItemSchema).max(40)).default({}),
        /** Música de fondo. Nunca suena sola: el invitado la enciende. */
        music: z
          .object({
            src: z.string().min(1).max(2000).optional(),
            title: z.string().trim().max(160).optional(),
          })
          .optional(),
        // Se conservan por compatibilidad con los eventos ya guardados.
        cover: photoSchema.optional(),
        photos: z.array(photoSchema).max(40).default([]),
      })
      .default({ sections: [], media: {}, photos: [] }),
  })
  .superRefine((data, ctx) => {
    if (!data.locales.includes(data.primaryLocale)) {
      ctx.addIssue({
        code: 'custom',
        path: ['primaryLocale'],
        message: 'El idioma principal debe estar entre los idiomas activos',
      });
    }
    if (new Set(data.locales).size !== data.locales.length) {
      ctx.addIssue({ code: 'custom', path: ['locales'], message: 'Idiomas repetidos' });
    }
    const primaryTitle = data.title[data.primaryLocale];
    if (!primaryTitle) {
      ctx.addIssue({
        code: 'custom',
        path: ['title', data.primaryLocale],
        message: 'Falta el título en el idioma principal',
      });
    }
    const sectionIds = new Set<string>();
    data.appearance.sections.forEach((section, index) => {
      if (sectionIds.has(section.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['appearance', 'sections', index, 'id'],
          message: 'Sección repetida',
        });
      }
      sectionIds.add(section.id);
    });
    const venueIds = new Set<string>();
    data.venues.forEach((venue, index) => {
      if (venueIds.has(venue.id)) {
        ctx.addIssue({ code: 'custom', path: ['venues', index, 'id'], message: 'Id repetido' });
      }
      venueIds.add(venue.id);
    });
    data.sections.schedule.items.forEach((item, index) => {
      if (item.venueId && !venueIds.has(item.venueId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['sections', 'schedule', 'items', index, 'venueId'],
          message: 'El lugar no existe en la lista de sedes',
        });
      }
    });
  });

/** Datos del evento ya validados y con valores por defecto aplicados. */
export type EventData = z.output<typeof eventDataSchema>;
/** Datos como se capturan o se guardan (los valores por defecto son opcionales). */
export type EventDataInput = z.input<typeof eventDataSchema>;

export type EventType = (typeof EVENT_TYPES)[number];
export type VenueKind = (typeof VENUE_KINDS)[number];
export type GiftKind = (typeof GIFT_KINDS)[number];
export type PieceId = (typeof PIECE_IDS)[number];
export type LocalizedText = z.output<typeof localizedTextSchema>;
export type Photo = z.output<typeof photoSchema>;
export type Person = z.output<typeof personSchema>;
export type Protagonist = z.output<typeof protagonistSchema>;
export type Venue = z.output<typeof venueSchema>;
export type EventSections = EventData['sections'];
/** Claves de `EventData.sections`: las secciones que el esquema conoce. */
export type EventSectionId = keyof EventSections;
export type EventAppearance = EventData['appearance'];
export type MediaKind = (typeof MEDIA_KINDS)[number];
export type MediaItem = z.output<typeof mediaItemSchema>;
/** Orden y visibilidad de una sección de la página del evento. */
export type SectionChoice = EventAppearance['sections'][number];
export type EventMusic = NonNullable<EventAppearance['music']>;
export type { MotionLevel } from './motion-level';

/** Valida y completa los datos de un evento. Lanza un error si no cumplen el esquema. */
export function parseEventData(input: unknown): EventData {
  return eventDataSchema.parse(input);
}

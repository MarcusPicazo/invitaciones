import type { ComponentType } from 'react';
import { z } from 'zod';

import { locales, type Locale } from '@/i18n/locales';

import {
  EVENT_TYPES,
  PIECE_IDS,
  type EventData,
  type EventDataInput,
  type EventType,
  type LocalizedText,
  type PieceId,
} from './schema';

/**
 * Contrato entre la plataforma y las colecciones.
 *
 * Una pieza es un componente de React que recibe `PieceProps` y pinta. No lee la
 * base de datos, no llama servicios y no conoce rutas: todo le llega por props.
 */

/** Dónde se está mostrando la pieza. */
export type PieceMode =
  /** Evento real, visto por un invitado. */
  | 'live'
  /** Vista previa dentro del editor: los datos pueden estar incompletos. */
  | 'preview'
  /** Demo del catálogo con datos de ejemplo. */
  | 'demo';

/** Invitado al que va dirigida la invitación. */
export interface GuestContext {
  /** Nombre como lo escribió el anfitrión: "Familia Rodríguez", "Tía Carmen". */
  name: string;
  /** Lugares reservados. Con más de uno, los textos van en plural. */
  passes: number;
  /** Nota personal del anfitrión para este invitado. */
  note?: string;
  /** Token del link personal. Las piezas no lo muestran. */
  token?: string;
}

export interface RsvpAnswer {
  attending: boolean;
  /** Cuántos lugares usará (entre 1 y `guest.passes`). Cero si no asiste. */
  passes: number;
  /** Restricciones de alimentación, texto libre corto. */
  diet?: string;
  message?: string;
}

export interface RsvpResult {
  ok: boolean;
}

export interface RsvpContext {
  /** Respuesta ya guardada, si el invitado confirmó antes. */
  answer?: RsvpAnswer;
  /** `true` si la fecha límite ya pasó: se muestra la respuesta pero no se puede cambiar. */
  closed?: boolean;
  /** Guarda la respuesta. En la demo se guarda en el navegador; en vivo, en el servidor. */
  submit: (answer: RsvpAnswer) => Promise<RsvpResult>;
}

/** Enlaces a las otras piezas del mismo evento. Si falta uno, no se muestra el botón. */
export interface PieceLinks {
  invitation?: string;
  site?: string;
  album?: string;
}

/**
 * Enlace discreto a la plataforma al final de la invitación. La pieza lo pinta
 * como `<a href target="_top">`: así también sale del marco de las demos.
 */
export interface BrandingContext {
  /** Texto completo ya traducido: "Create yours" / "Crea la tuya". */
  label: string;
  href: string;
}

export interface PieceProps {
  data: EventData;
  /** Idioma en el que se pinta ahora mismo. */
  locale: Locale;
  /**
   * Cambia el idioma sin recargar. Solo llega cuando el evento tiene más de un
   * idioma activo: si falta, la pieza no muestra el botón de idioma.
   */
  onLocaleChange?: (locale: Locale) => void;
  mode: PieceMode;
  /** El invitado pidió menos movimiento: fundidos suaves, sin parallax ni 3D. */
  reducedMotion: boolean;
  /** Modo ligero: ahorro de datos o poca memoria. Sin lienzos animados ni video. */
  lite: boolean;
  /** Solo en la invitación. */
  guest?: GuestContext;
  /** Solo en la invitación, y solo si el evento pide confirmación. */
  rsvp?: RsvpContext;
  links: PieceLinks;
  branding?: BrandingContext;
}

export type PieceComponent = ComponentType<PieceProps>;

// ── Manifiesto ──────────────────────────────────────────────────────────────

const localizedLabel = z.object(
  Object.fromEntries(locales.map((locale) => [locale, z.string().trim().min(1)])) as Record<
    Locale,
    z.ZodString
  >,
);

const thumbnailSchema = z.object({
  src: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  blurDataURL: z.string().optional(),
});

/** Miniaturas de una colección en un idioma: una por pieza. */
const pieceThumbnails = z.partialRecord(z.enum(PIECE_IDS), thumbnailSchema);

export const collectionManifestSchema = z
  .object({
    /** Identificador en minúsculas con guiones. Igual al nombre de la carpeta. */
    slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    /** Versión de la colección (semver). Sube cuando cambia su diseño. */
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    name: localizedLabel,
    /** Una línea para la tarjeta del catálogo. */
    tagline: localizedLabel,
    description: localizedLabel,
    eventTypes: z.array(z.enum(EVENT_TYPES)).min(1),
    /** Piezas que implementa. Cada una debe existir en `pieces.tsx`. */
    pieces: z.array(z.enum(PIECE_IDS)).min(1),
    palettes: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          name: localizedLabel,
          /** Colores de muestra para el selector, del más oscuro al acento. */
          swatches: z
            .array(z.string().regex(/^#[0-9a-fA-F]{6}$/))
            .min(2)
            .max(6),
        }),
      )
      .min(1),
    defaultPalette: z.string(),
    fonts: z
      .array(
        z.object({
          family: z.string().min(1),
          role: z.enum(['display', 'text', 'accent', 'mono']),
          /** Solo dos familias por colección se precargan; el resto llega después. */
          preload: z.boolean(),
        }),
      )
      .min(1),
    /** Miniaturas para el catálogo: una por pieza, en cada idioma de la plataforma. */
    thumbnails: z.object(
      Object.fromEntries(locales.map((locale) => [locale, pieceThumbnails])) as Record<
        Locale,
        typeof pieceThumbnails
      >,
    ),
  })
  .superRefine((manifest, ctx) => {
    if (!manifest.palettes.some((palette) => palette.id === manifest.defaultPalette)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultPalette'],
        message: 'La paleta por defecto no está en la lista de paletas',
      });
    }
    if (new Set(manifest.pieces).size !== manifest.pieces.length) {
      ctx.addIssue({ code: 'custom', path: ['pieces'], message: 'Piezas repetidas' });
    }
    if (manifest.fonts.filter((font) => font.preload).length > 2) {
      ctx.addIssue({
        code: 'custom',
        path: ['fonts'],
        message: 'Máximo dos familias precargadas por colección',
      });
    }
  });

export type CollectionManifest = z.output<typeof collectionManifestSchema>;
export type CollectionPalette = CollectionManifest['palettes'][number];

// ── Datos de ejemplo ────────────────────────────────────────────────────────

/** Invitado de ejemplo para la demo. Se elige con `#id` en la dirección. */
export interface SampleGuest {
  id: string;
  name: string;
  passes: number;
  /** Idioma en el que este invitado abre la invitación. */
  locale?: Locale;
  note?: LocalizedText;
}

export interface CollectionSample {
  data: EventDataInput;
  /** Al menos uno. El primero es el que se muestra si no hay `#id`. */
  guests: SampleGuest[];
  /**
   * Muestra para los demás tipos de evento que la colección admite (por ejemplo
   * `sweet16` en una colección de XV años). Sin ella, la demo de ese tipo usa
   * la muestra principal y solo le cambia el tipo.
   */
  variants?: Partial<Record<EventType, { data: EventDataInput; guests?: SampleGuest[] }>>;
}

/** Textos fijos de una colección: un JSON anidado de cadenas. */
export interface CollectionMessages {
  [key: string]: string | CollectionMessages;
}

/** Entrada del registro: lo que la plataforma sabe de una colección sin cargar sus piezas. */
export interface CollectionEntry {
  manifest: CollectionManifest;
  loadSample: () => Promise<CollectionSample>;
}

export type { EventData, EventDataInput, LocalizedText, PieceId };

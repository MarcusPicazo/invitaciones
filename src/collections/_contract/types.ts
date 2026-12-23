import type { ComponentType } from 'react';
import { z } from 'zod';

import { locales, type Locale } from '@/i18n/locales';

import { MOTION_LEVELS } from '../_runtime/motion-kit/levels';
import type { MotionControl } from '../_runtime/motion-kit/MotionLevel';

import { getFontPair } from './fontPairs';
import { isLibraryPalette } from './palettes';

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
  /**
   * Nivel de movimiento (`cine`, `suave`, `minimo`) y el interruptor visible
   * "Animaciones". `reducedMotion` equivale a `motion.level === 'minimo'`.
   * Las colecciones lo leen con `motionFromProps(props)`.
   */
  motion?: MotionControl;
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

/** Etiquetas de estilo para el filtro del catálogo. */
export const STYLE_TAGS = [
  'editorial',
  'botanica',
  'clasica',
  'playa',
  'nocturna',
  'romantica',
  'arquitectonica',
  'fiesta',
  'neon',
  'graduacion',
] as const;
export type StyleTag = (typeof STYLE_TAGS)[number];

const idPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slotIdPattern = /^[a-z][a-zA-Z0-9]*$/;

/**
 * Espacio de medios: un lugar de la colección donde va una foto, un video o un
 * audio del anfitrión.
 *
 * - `required`: la colección no se ve completa sin él. El Estudio no marca el
 *   evento como listo hasta llenarlo, y la demo lo llena con una ilustración de
 *   muestra etiquetada.
 * - `optional`: si está vacío, la colección pinta su propio arte ahí. Nunca un hueco.
 * - `none`: esa sección es solo arte de la colección (se declara para que el
 *   Estudio pueda explicarlo).
 */
const mediaSlotSchema = z
  .object({
    id: z.string().regex(slotIdPattern),
    piece: z.enum(PIECE_IDS),
    /** Sección de la pieza donde aparece: `hero`, `story`, `opening`… */
    section: z.string().regex(/^[a-z][a-zA-Z0-9]*$/),
    kind: z.enum(['image', 'video', 'image|video', 'audio', 'none']),
    requirement: z.enum(['required', 'optional', 'none']),
    /** Nombre del espacio para el Estudio: "Foto de portada". */
    label: localizedLabel,
    /** Proporción recomendada, `ancho:alto`. */
    aspect: z
      .string()
      .regex(/^\d+:\d+$/)
      .optional(),
    /** Cuántos archivos admite. Por defecto, uno. */
    max: z.number().int().min(1).max(24).optional(),
    maxVideoSeconds: z.number().int().min(1).max(15).optional(),
  })
  .superRefine((slot, ctx) => {
    if ((slot.kind === 'none') !== (slot.requirement === 'none')) {
      ctx.addIssue({
        code: 'custom',
        path: ['requirement'],
        message: 'Un espacio "none" lleva kind y requirement en "none", y solo ese',
      });
    }
  });

export type MediaSlot = z.output<typeof mediaSlotSchema>;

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
    /** Paletas propias de la colección (pueden ser cero si usa solo las de la biblioteca). */
    palettes: z.array(
      z.object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        name: localizedLabel,
        /** Colores de muestra para el selector, del más oscuro al acento. */
        swatches: z
          .array(z.string().regex(/^#[0-9a-fA-F]{6}$/))
          .min(2)
          .max(6),
      }),
    ),
    /** Paletas de la biblioteca (`palettes.ts`) que la colección ofrece, por id. */
    libraryPalettes: z.array(z.string().regex(idPattern)),
    defaultPalette: z.string(),
    /** Fondo principal de la colección: decide cómo se reparte una paleta. */
    tone: z.enum(['dark', 'light']),
    /** `true` si admite "Mi color" (un color de firma propio sobre una paleta de la biblioteca). */
    customAccent: z.boolean(),
    /** Pares tipográficos que ofrece (ids de `fontPairs.ts`). */
    fontPairs: z.array(z.string().regex(idPattern)).min(1).max(3),
    defaultFontPair: z.string(),
    /** Variantes de apertura de la invitación. */
    intros: z.array(z.object({ id: z.string().regex(idPattern), name: localizedLabel })).min(1),
    defaultIntro: z.string(),
    /**
     * Secciones que la página del evento soporta, en su orden por defecto. Las
     * `fixed` no se pueden ocultar ni mover.
     */
    sections: z.array(z.object({ id: z.string().regex(slotIdPattern), fixed: z.boolean() })).min(1),
    /** `false` si el diseño no permite cambiar el orden de las secciones. */
    sectionsReorderable: z.boolean(),
    mediaSlots: z.array(mediaSlotSchema),
    /** Solo las colecciones que lo declaran cargan WebGL, y solo en nivel `cine`. */
    webgl: z.boolean(),
    /** Niveles de movimiento que la colección distingue. `minimo` es obligatorio. */
    motionLevels: z.array(z.enum(MOTION_LEVELS)).min(1),
    /** `true` si las piezas muestran el interruptor visible "Animaciones". */
    motionToggle: z.boolean(),
    /** Etiquetas para el filtro de estilo del catálogo. */
    style: z.array(z.enum(STYLE_TAGS)).min(1),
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
    const paletteIds = [
      ...manifest.palettes.map((palette) => palette.id),
      ...manifest.libraryPalettes,
    ];
    if (paletteIds.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['palettes'],
        message: 'Se necesita al menos una paleta',
      });
    }
    if (new Set(paletteIds).size !== paletteIds.length) {
      ctx.addIssue({ code: 'custom', path: ['palettes'], message: 'Paletas repetidas' });
    }
    manifest.palettes.forEach((palette, index) => {
      if (isLibraryPalette(palette.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['palettes', index, 'id'],
          message: `"${palette.id}" ya es una paleta de la biblioteca: usa otro id`,
        });
      }
    });
    manifest.libraryPalettes.forEach((id, index) => {
      if (!isLibraryPalette(id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['libraryPalettes', index],
          message: `"${id}" no existe en la biblioteca de paletas`,
        });
      }
    });
    if (!paletteIds.includes(manifest.defaultPalette)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultPalette'],
        message: 'La paleta por defecto no está en la lista de paletas',
      });
    }
    if (manifest.customAccent && manifest.libraryPalettes.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['customAccent'],
        message: '"Mi color" necesita al menos una paleta de la biblioteca como punto de partida',
      });
    }
    const families = new Set(manifest.fonts.map((font) => font.family));
    manifest.fontPairs.forEach((id, index) => {
      const pair = getFontPair(id);
      if (!pair) {
        ctx.addIssue({
          code: 'custom',
          path: ['fontPairs', index],
          message: `"${id}" no existe en los pares tipográficos`,
        });
        return;
      }
      for (const family of [pair.display, pair.text, ...(pair.script ? [pair.script] : [])]) {
        if (!families.has(family)) {
          ctx.addIssue({
            code: 'custom',
            path: ['fonts'],
            message: `El par "${id}" necesita la familia "${family}" en fonts`,
          });
        }
      }
    });
    if (!manifest.fontPairs.includes(manifest.defaultFontPair)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultFontPair'],
        message: 'El par por defecto no está en fontPairs',
      });
    }
    if (!manifest.intros.some((intro) => intro.id === manifest.defaultIntro)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultIntro'],
        message: 'La apertura por defecto no está en intros',
      });
    }
    for (const [path, ids] of [
      ['intros', manifest.intros.map((intro) => intro.id)],
      ['sections', manifest.sections.map((section) => section.id)],
      ['mediaSlots', manifest.mediaSlots.map((slot) => slot.id)],
    ] as const) {
      if (new Set(ids).size !== ids.length) {
        ctx.addIssue({ code: 'custom', path: [path], message: 'Ids repetidos' });
      }
    }
    manifest.mediaSlots.forEach((slot, index) => {
      if (!manifest.pieces.includes(slot.piece)) {
        ctx.addIssue({
          code: 'custom',
          path: ['mediaSlots', index, 'piece'],
          message: `La colección no tiene la pieza "${slot.piece}"`,
        });
      }
    });
    if (!manifest.motionLevels.includes('minimo')) {
      ctx.addIssue({
        code: 'custom',
        path: ['motionLevels'],
        message: 'Toda colección soporta el nivel "minimo"',
      });
    }
    if (manifest.webgl && !manifest.motionLevels.includes('cine')) {
      ctx.addIssue({
        code: 'custom',
        path: ['webgl'],
        message: 'WebGL solo corre en nivel "cine": decláralo en motionLevels',
      });
    }
    if (new Set(manifest.pieces).size !== manifest.pieces.length) {
      ctx.addIssue({ code: 'custom', path: ['pieces'], message: 'Piezas repetidas' });
    }
    if (new Set(manifest.style).size !== manifest.style.length) {
      ctx.addIssue({ code: 'custom', path: ['style'], message: 'Etiquetas repetidas' });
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
/** Como se escribe en `manifest.ts`: los valores por defecto son opcionales. */
export type CollectionManifestInput = z.input<typeof collectionManifestSchema>;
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

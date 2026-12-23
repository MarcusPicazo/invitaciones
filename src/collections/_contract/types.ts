import type { ComponentType } from 'react';
import { z } from 'zod';

import { locales, type Locale } from '@/i18n/locales';

import { FONT_PAIR_IDS } from './fontPairs';
import { MOTION_LEVELS, type MotionLevel } from './motion-level';
import { getLibraryPalette, isLibraryPalette, paletteTokens, type PaletteTokens } from './palettes';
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

/**
 * Interruptor visible "Animaciones ON/OFF" de la pieza. La elección se guarda
 * en el navegador del invitado y vale para todas las piezas.
 */
export interface MotionControl {
  /** `false` si el invitado apagó las animaciones. */
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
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
  /**
   * Nivel de movimiento con el que se pinta, ya resuelto por la plataforma: lo
   * que pidió el anfitrión, lo que soporta la colección y lo que pide el
   * invitado (movimiento reducido, interruptor apagado, modo ligero).
   */
  motionLevel: MotionLevel;
  /**
   * Para pintar el interruptor "Animaciones ON/OFF". Si falta, la pieza no lo
   * muestra.
   */
  motionControl?: MotionControl;
  /**
   * Solo fundidos suaves, sin parallax ni 3D. Es `motionLevel === 'minimo'`:
   * se conserva para las colecciones que ya lo usaban.
   */
  reducedMotion: boolean;
  /**
   * Modo ligero: ahorro de datos, poca memoria o nivel `suave`. Sin lienzos
   * animados pesados ni video.
   */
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

/** Paleta propia de una colección: sus colores viven en su `theme.css`. */
const ownPaletteSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: localizedLabel,
  /** Colores de muestra para el selector, del más oscuro al acento. */
  swatches: z
    .array(z.string().regex(/^#[0-9a-fA-F]{6}$/))
    .min(2)
    .max(6),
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

/** Qué admite un espacio de medios. `none`: esa parte es solo arte de la colección. */
export const MEDIA_SLOT_KINDS = ['image', 'video', 'image|video', 'audio', 'none'] as const;

/** Un video del cliente dura como mucho esto, en segundos. */
export const MAX_VIDEO_SECONDS = 15;

const idSchema = z.string().regex(/^[a-zA-Z][a-zA-Z0-9-]{0,39}$/);

const mediaSlotSchema = z.object({
  id: idSchema,
  /** Pieza donde se ve. `album` se puede declarar aunque el álbum aún no exista. */
  piece: z.enum(PIECE_IDS),
  /** Parte de la pieza donde va: `hero`, `opening`, `story`… */
  section: idSchema,
  kind: z.enum(MEDIA_SLOT_KINDS),
  /**
   * `required`: la colección no se ve completa sin él. `optional`: si está
   * vacío, la colección pinta su propio arte. No aplica con `kind: 'none'`.
   */
  requirement: z.enum(['required', 'optional']).optional(),
  /** Proporción recomendada, ancho:alto ("4:5"). */
  aspect: z
    .string()
    .regex(/^\d{1,2}:\d{1,2}$/)
    .optional(),
  /** Cuántos archivos caben. Por defecto, uno (ver `slotMax` en `media.ts`). */
  max: z.number().int().min(1).max(40).optional(),
  maxVideoSeconds: z.number().positive().max(MAX_VIDEO_SECONDS).optional(),
  /**
   * Para colecciones que pintan las fotos de `sections.story.milestones`: las
   * imágenes de este espacio se reparten, en orden, entre los momentos de la
   * historia que no tengan foto (lo hace `applyAppearance`).
   */
  fills: z.enum(['storyMilestones']).optional(),
  /** Nombre del espacio en el Estudio: "Foto de portada". */
  label: localizedLabel,
});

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
    /**
     * Paletas que ofrece. Cada entrada es el id de una paleta de la biblioteca
     * (`palettes.ts`) o una paleta propia de la colección, con sus colores en
     * su CSS. Usa `collectionPalettes(manifest)` para leerlas ya resueltas.
     */
    palettes: z.array(z.union([z.string().regex(/^[a-z0-9-]+$/), ownPaletteSchema])).min(1),
    defaultPalette: z.string(),
    /** Pares tipográficos que ofrece (ids de `fontPairs.ts`), de uno a tres. */
    fontPairs: z.array(z.enum(FONT_PAIR_IDS)).min(1).max(3),
    defaultFontPair: z.string(),
    /** Variantes de apertura que ofrece. Al menos una. */
    intros: z.array(z.object({ id: idSchema, name: localizedLabel })).min(1),
    defaultIntro: z.string(),
    /**
     * Secciones que su página del evento sabe pintar, en su orden por defecto.
     * Los ids son las claves de `EventData.sections` (`story`, `schedule`…)
     * más los propios de la colección (`court`, `travel`). Las `fixed` no se
     * pueden ocultar.
     */
    sections: z.array(z.object({ id: idSchema, fixed: z.boolean() })),
    /** `true` si la colección respeta el orden de `appearance.sections`. */
    sectionOrder: z.boolean(),
    /** Dónde puede ir una foto, un video o un audio del cliente. */
    mediaSlots: z.array(mediaSlotSchema),
    /** `true` si usa WebGL (siempre con respaldo, y nunca en `suave` ni `minimo`). */
    webgl: z.boolean(),
    /** Niveles de movimiento que soporta. `minimo` es obligatorio. */
    motionLevels: z.array(z.enum(MOTION_LEVELS)).min(1),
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
    const repeated = (values: readonly string[]) =>
      values.filter((value, index) => values.indexOf(value) !== index);

    // Paletas: las de biblioteca deben existir y las propias no pueden usar un id de la biblioteca.
    manifest.palettes.forEach((entry, index) => {
      if (typeof entry === 'string') {
        if (!isLibraryPalette(entry)) {
          ctx.addIssue({
            code: 'custom',
            path: ['palettes', index],
            message: `"${entry}" no existe en la biblioteca de paletas`,
          });
        }
      } else if (isLibraryPalette(entry.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['palettes', index, 'id'],
          message: `"${entry.id}" ya es una paleta de la biblioteca: usa otro id o solo el id`,
        });
      }
    });
    const paletteIds = manifest.palettes.map((entry) =>
      typeof entry === 'string' ? entry : entry.id,
    );
    for (const id of new Set(repeated(paletteIds))) {
      ctx.addIssue({ code: 'custom', path: ['palettes'], message: `Paleta repetida: "${id}"` });
    }
    if (!paletteIds.includes(manifest.defaultPalette)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultPalette'],
        message: 'La paleta por defecto no está en la lista de paletas',
      });
    }

    if (repeated(manifest.fontPairs).length > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['fontPairs'],
        message: 'Pares tipográficos repetidos',
      });
    }
    if (!(manifest.fontPairs as readonly string[]).includes(manifest.defaultFontPair)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultFontPair'],
        message: 'El par tipográfico por defecto no está en `fontPairs`',
      });
    }

    const introIds = manifest.intros.map((intro) => intro.id);
    if (repeated(introIds).length > 0) {
      ctx.addIssue({ code: 'custom', path: ['intros'], message: 'Aperturas repetidas' });
    }
    if (!introIds.includes(manifest.defaultIntro)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultIntro'],
        message: 'La apertura por defecto no está en `intros`',
      });
    }

    if (repeated(manifest.sections.map((section) => section.id)).length > 0) {
      ctx.addIssue({ code: 'custom', path: ['sections'], message: 'Secciones repetidas' });
    }

    if (repeated(manifest.mediaSlots.map((slot) => slot.id)).length > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['mediaSlots'],
        message: 'Espacios de medios repetidos',
      });
    }
    manifest.mediaSlots.forEach((slot, index) => {
      const path = ['mediaSlots', index];
      if (slot.piece !== 'album' && !manifest.pieces.includes(slot.piece)) {
        ctx.addIssue({
          code: 'custom',
          path: [...path, 'piece'],
          message: `La colección no tiene la pieza "${slot.piece}"`,
        });
      }
      if (slot.kind === 'none' ? slot.requirement !== undefined : slot.requirement === undefined) {
        ctx.addIssue({
          code: 'custom',
          path: [...path, 'requirement'],
          message:
            slot.kind === 'none'
              ? 'Un espacio `none` no lleva `requirement`'
              : 'Falta `requirement` (`required` u `optional`)',
        });
      }
      if (slot.maxVideoSeconds !== undefined && !slot.kind.includes('video')) {
        ctx.addIssue({
          code: 'custom',
          path: [...path, 'maxVideoSeconds'],
          message: '`maxVideoSeconds` solo aplica a espacios que admiten video',
        });
      }
      if (slot.fills && slot.kind !== 'image') {
        ctx.addIssue({
          code: 'custom',
          path: [...path, 'fills'],
          message: '`fills` solo aplica a espacios de imagen',
        });
      }
    });

    if (!manifest.motionLevels.includes('minimo')) {
      ctx.addIssue({
        code: 'custom',
        path: ['motionLevels'],
        message: 'Toda colección soporta el nivel `minimo`',
      });
    }
    if (repeated(manifest.motionLevels).length > 0) {
      ctx.addIssue({ code: 'custom', path: ['motionLevels'], message: 'Niveles repetidos' });
    }
    if (repeated(manifest.style).length > 0) {
      ctx.addIssue({ code: 'custom', path: ['style'], message: 'Etiquetas repetidas' });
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
/** Una entrada de `manifest.palettes`: id de la biblioteca o paleta propia. */
export type CollectionPaletteEntry = CollectionManifest['palettes'][number];
export type OwnPalette = z.output<typeof ownPaletteSchema>;
export type MediaSlot = CollectionManifest['mediaSlots'][number];
export type MediaSlotKind = (typeof MEDIA_SLOT_KINDS)[number];
export type CollectionIntro = CollectionManifest['intros'][number];
export type CollectionSection = CollectionManifest['sections'][number];
export type StyleTag = (typeof STYLE_TAGS)[number];

/** Paleta de una colección lista para mostrar, sea de la biblioteca o propia. */
export interface CollectionPalette {
  id: string;
  name: Record<Locale, string>;
  /**
   * Colores de muestra. En las de biblioteca son sus cinco valores: `ink`,
   * `base`, `accent`, `accent2` y `soft`.
   */
  swatches: string[];
  source: 'library' | 'own';
  /** Solo en las de biblioteca: los cinco valores y sus derivados legibles. */
  tokens?: PaletteTokens;
}

/** Paletas de la colección ya resueltas, en el orden del manifiesto. */
export function collectionPalettes(
  manifest: Pick<CollectionManifest, 'palettes'>,
): CollectionPalette[] {
  return manifest.palettes.flatMap((entry): CollectionPalette[] => {
    if (typeof entry !== 'string') return [{ ...entry, source: 'own' }];
    const library = getLibraryPalette(entry);
    if (!library) return [];
    return [
      {
        id: library.id,
        name: library.name,
        swatches: [library.ink, library.base, library.accent, library.accent2, library.soft],
        source: 'library',
        tokens: paletteTokens(library),
      },
    ];
  });
}

/** `true` si la colección ofrece esa paleta. */
export function collectionHasPalette(
  manifest: Pick<CollectionManifest, 'palettes'>,
  id: unknown,
): id is string {
  return manifest.palettes.some((entry) => (typeof entry === 'string' ? entry : entry.id) === id);
}

/** Paleta por defecto de la colección, ya resuelta. */
export function defaultCollectionPalette(
  manifest: Pick<CollectionManifest, 'palettes' | 'defaultPalette'>,
): CollectionPalette | undefined {
  const palettes = collectionPalettes(manifest);
  return palettes.find((palette) => palette.id === manifest.defaultPalette) ?? palettes[0];
}

/**
 * Etiqueta de medios para el catálogo: `video` ("con video") si algún espacio
 * admite video, `photos` ("con tus fotos") si alguno admite imagen y `art`
 * ("pura ilustración") si la colección no usa fotos ni video del cliente.
 */
export function mediaSummary(
  manifest: Pick<CollectionManifest, 'mediaSlots'>,
): 'photos' | 'video' | 'art' {
  const kinds = manifest.mediaSlots.map((slot) => slot.kind);
  if (kinds.some((kind) => kind.includes('video'))) return 'video';
  if (kinds.some((kind) => kind.includes('image'))) return 'photos';
  return 'art';
}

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

export type { EventData, EventDataInput, LocalizedText, MotionLevel, PieceId };

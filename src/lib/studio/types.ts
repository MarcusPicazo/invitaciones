import type { CollectionSlug } from '@/collections/_contract/registry';
import type { EventData, MediaItem } from '@/collections/_contract/schema';
import type { CollectionManifest } from '@/collections/_contract/types';
import type { Locale } from '@/i18n/locales';

/**
 * Contrato del Estudio (el menú de personalización).
 *
 * El Estudio funciona sin servidor: el borrador vive en el navegador
 * (`localStorage` para los datos, IndexedDB para fotos y videos). Este archivo
 * define las formas que comparten el proveedor de estado, los pasos del panel y
 * la vista previa. La implementación está en `src/lib/studio/` (lógica pura y
 * almacenamiento) y `src/components/studio/` (interfaz).
 */

/** Pasos del panel, en el orden en que se muestran. */
export const STUDIO_STEPS = [
  'guide',
  'collection',
  'details',
  'palette',
  'type',
  'motion',
  'sections',
  'media',
  'languages',
  'review',
] as const;

export type StudioStep = (typeof STUDIO_STEPS)[number];

export const DRAFT_VERSION = 1;

/** Invitado de muestra con el que se ve la invitación en la vista previa. */
export interface DraftGuest {
  name: string;
  passes: number;
}

/**
 * Borrador de un evento. `data` siempre cumple el esquema `EventData`: un
 * cambio que lo rompería no se guarda (el campo muestra su error y la vista
 * previa conserva el último valor válido).
 *
 * Los medios del anfitrión se guardan en IndexedDB y en `data.appearance.media`
 * su `src` es `idb:<clave>`; `StudioApi.media.resolve` los convierte en una
 * dirección que el navegador puede pintar.
 */
export interface StudioDraft {
  version: typeof DRAFT_VERSION;
  /** Id local, generado en el navegador. */
  id: string;
  collection: CollectionSlug;
  data: EventData;
  guest: DraftGuest;
  /** Fechas ISO. */
  createdAt: string;
  updatedAt: string;
  /**
   * `true` mientras los datos del evento siguen siendo los de ejemplo, sin
   * tocar. Con eso, cambiar de colección muestra el ejemplo de la colección
   * nueva en lugar de arrastrar el de la anterior; en cuanto el anfitrión
   * escribe algo suyo pasa a `false` y sus datos se conservan siempre.
   */
  fromSample?: boolean;
}

export type PreviewPiece = 'invitation' | 'site' | 'album';
export type PreviewDevice = 'mobile' | 'desktop';

/** Qué muestra la vista previa. No forma parte del borrador. */
export interface PreviewState {
  piece: PreviewPiece;
  device: PreviewDevice;
  /** Idioma en el que se pinta la pieza (no el de la interfaz del Estudio). */
  locale: Locale;
  /** Cambia para volver a montar la pieza: "Ver apertura otra vez". */
  replay: number;
}

/** Por qué no se aceptó un archivo. La interfaz lo traduce. */
export type MediaError =
  | 'empty'
  | 'unsupported-format'
  | 'too-large'
  | 'too-long'
  | 'unknown-duration'
  | 'slot-full'
  | 'storage';

export type MediaResult = { ok: true; item: MediaItem } | { ok: false; error: MediaError };

export type ImportResult = { ok: true } | { ok: false; error: 'not-json' | 'invalid' | 'version' };

/** Estado del guardado local, para el aviso "Guardado en este navegador". */
export type SaveState = 'idle' | 'saving' | 'saved' | 'error';

/** Un pendiente de la lista "Revisar". */
export interface ChecklistItem {
  id: string;
  kind: 'required-media' | 'required-field' | 'contrast' | 'translation';
  /** Paso del panel donde se resuelve. */
  step: StudioStep;
  /** Datos para armar el texto (por ejemplo, el nombre del espacio de medios). */
  detail?: string;
  /** `true` si impide publicar; `false` si es solo una sugerencia. */
  blocking: boolean;
}

/** Lo que entrega `useStudio()` a los pasos del panel y a la vista previa. */
export interface StudioApi {
  /** `false` hasta leer el borrador del navegador (el primer render es el del servidor). */
  ready: boolean;
  draft: StudioDraft;
  /** Atajo de `draft.data`. */
  data: EventData;
  /** Manifiesto de la colección del borrador. */
  manifest: CollectionManifest;
  /** Idioma de la interfaz del Estudio. */
  uiLocale: Locale;
  /** Estado del guardado en este navegador. */
  saveState: SaveState;

  step: StudioStep;
  setStep: (step: StudioStep) => void;

  /**
   * Cambia los datos del evento. Recibe los datos actuales y devuelve los
   * nuevos; si no cumplen el esquema, no se guardan y devuelve `false`.
   */
  update: (recipe: (data: EventData) => EventData) => boolean;
  /** Atajo para cambiar solo la apariencia (paleta, tipografía, movimiento…). */
  setAppearance: (patch: Partial<EventData['appearance']>) => boolean;
  /**
   * Cambia de colección conservando los datos y los medios compatibles. Lo que
   * la colección nueva no admite (paleta, tipografía, apertura) cae a su valor
   * por defecto. Devuelve los ids de los espacios de medios que se pierden.
   */
  setCollection: (slug: CollectionSlug) => string[];
  setGuest: (patch: Partial<DraftGuest>) => void;
  /** Reemplaza los datos por los de ejemplo de la colección ("Rellenar con ejemplo"). */
  fillWithSample: () => Promise<void>;
  /** Empieza de cero con la colección actual. */
  reset: () => Promise<void>;

  preview: PreviewState;
  setPreview: (patch: Partial<Omit<PreviewState, 'replay'>>) => void;
  /** Vuelve a montar la pieza para ver la apertura otra vez. */
  replayIntro: () => void;

  media: {
    /** Valida y guarda un archivo en un espacio de medios. */
    add: (slotId: string, file: File) => Promise<MediaResult>;
    remove: (slotId: string, index: number) => Promise<void>;
    setFocal: (slotId: string, index: number, focal: { x: number; y: number }) => void;
    /** Dirección pintable de un medio (`blob:` si vive en IndexedDB). Vacía si aún no carga. */
    resolve: (src: string) => string;
  };
  /** Guarda el archivo de música del anfitrión y devuelve su `src` (`idb:<clave>`). */
  saveMusicFile: (file: File) => Promise<string | null>;

  /** Pendientes para publicar. */
  checklist: ChecklistItem[];
  /** Borrador como texto JSON, para "Exportar". Los medios locales no viajan. */
  exportDraft: () => string;
  importDraft: (json: string) => ImportResult;
  /** Enlace local que reconstruye el borrador desde la dirección. */
  shareUrl: () => string;
  /**
   * El mismo enlace, comprimido cuando el navegador puede (queda mucho más
   * corto). Es el que usa "Copiar enlace de vista previa".
   */
  createShareUrl: () => Promise<string>;
}

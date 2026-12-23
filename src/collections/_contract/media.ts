import type { EventData, MediaItem, MediaKind } from './schema';
import type { CollectionManifest, MediaSlot } from './types';

/**
 * Reglas de los espacios de medios: qué archivo cabe en cada espacio y qué le
 * falta a un evento para estar completo. Funciones puras y sin dependencias:
 * las usan el Estudio, las colecciones y el verificador.
 */

const MB = 1024 * 1024;

export const MEDIA_LIMITS = {
  /** Una imagen, antes de redimensionarla. */
  imageBytes: 12 * MB,
  /** Un video: va sin audio y en bucle. */
  videoBytes: 6 * MB,
  videoSeconds: 15,
  /** Un audio corto (por ejemplo, un mensaje de voz de la familia). */
  audioBytes: 3 * MB,
  audioSeconds: 60,
} as const;

/** Formatos que se aceptan, por tipo de archivo (MIME). */
export const MEDIA_FORMATS: Record<MediaKind, readonly string[]> = {
  image: ['image/jpeg', 'image/png', 'image/webp'],
  video: ['video/mp4', 'video/webm'],
  audio: ['audio/mpeg', 'audio/mp4', 'audio/aac', 'audio/ogg', 'audio/webm'],
};

/** Cuántos archivos caben en un espacio de medios (uno si no se indica). */
export function slotMax(slot: Pick<MediaSlot, 'max'>): number {
  return slot.max ?? 1;
}

/** `true` si el espacio admite ese tipo de archivo. */
export function slotAccepts(slot: Pick<MediaSlot, 'kind'>, kind: MediaKind): boolean {
  return slot.kind !== 'none' && slot.kind.split('|').includes(kind);
}

/** Lo que tiene de malo un archivo para un espacio. */
export type MediaProblem =
  /** El espacio no admite ese tipo de archivo. */
  | 'kind'
  /** Formato no aceptado. */
  | 'format'
  /** Pesa demasiado. */
  | 'size'
  /** Dura demasiado, o no se pudo leer su duración. */
  | 'duration';

export interface MediaFile {
  kind: MediaKind;
  bytes: number;
  /** Obligatoria en video y audio. */
  durationSeconds?: number;
  /** Tipo MIME del archivo (`image/jpeg`). Si falta, no se revisa el formato. */
  mimeType?: string;
}

export interface MediaFileCheck {
  ok: boolean;
  problems: MediaProblem[];
}

/**
 * Revisa un archivo antes de aceptarlo en un espacio: imagen de hasta 12 MB
 * (JPG, PNG o WebP); video de hasta 15 s y 6 MB (MP4 o WebM); audio de hasta
 * 60 s y 3 MB.
 */
export function validateMediaFile(
  file: MediaFile,
  slot: Pick<MediaSlot, 'kind' | 'maxVideoSeconds'>,
): MediaFileCheck {
  const problems: MediaProblem[] = [];
  if (!slotAccepts(slot, file.kind)) problems.push('kind');

  const mimeType = file.mimeType?.split(';')[0]?.trim().toLowerCase();
  if (mimeType !== undefined && !MEDIA_FORMATS[file.kind].includes(mimeType)) {
    problems.push('format');
  }

  const maxBytes = {
    image: MEDIA_LIMITS.imageBytes,
    video: MEDIA_LIMITS.videoBytes,
    audio: MEDIA_LIMITS.audioBytes,
  }[file.kind];
  if (!(file.bytes > 0) || file.bytes > maxBytes) problems.push('size');

  if (file.kind !== 'image') {
    const maxSeconds =
      file.kind === 'video'
        ? Math.min(slot.maxVideoSeconds ?? MEDIA_LIMITS.videoSeconds, MEDIA_LIMITS.videoSeconds)
        : MEDIA_LIMITS.audioSeconds;
    const seconds = file.durationSeconds;
    if (seconds === undefined || !(seconds > 0) || seconds > maxSeconds) problems.push('duration');
  }

  return { ok: problems.length === 0, problems };
}

/**
 * Lo que el evento puso en un espacio de medios. Vacío si no hay nada: la
 * colección pinta entonces su propio arte, nunca un hueco.
 */
export function mediaFor(data: Pick<EventData, 'appearance'>, slotId: string): MediaItem[] {
  return data.appearance.media[slotId] ?? [];
}

/**
 * Espacios obligatorios que el evento todavía no llena (o llena con un tipo de
 * archivo que el espacio no admite). Mientras haya alguno, el evento no está
 * listo para publicarse.
 */
export function missingRequiredMedia(
  manifest: Pick<CollectionManifest, 'mediaSlots'>,
  data: Pick<EventData, 'appearance'>,
): MediaSlot[] {
  return manifest.mediaSlots.filter(
    (slot) =>
      slot.requirement === 'required' &&
      !mediaFor(data, slot.id).some((item) => slotAccepts(slot, item.kind)),
  );
}

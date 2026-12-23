import { clamp } from './easings';
import type { MotionLevel } from './levels';

/**
 * Lógica de `MediaFrame`, sin DOM: validación de archivos, punto focal,
 * proporciones, cuándo se reproduce un video solo y la geometría del modo
 * picture-in-picture. La usan también el Estudio y las pruebas.
 */

export type MediaKind = 'image' | 'video';

/** Una foto o un video del cliente, tal como lo guarda `appearance.media`. */
export interface MediaItem {
  kind: MediaKind;
  src: string;
  /** Obligatorio en los videos: sin póster no se reproduce y se pinta el respaldo. */
  poster?: string;
  /** Punto de interés, en fracciones (0–1) desde la esquina superior izquierda. */
  focal?: { x: number; y: number };
  alt?: string;
  width?: number;
  height?: number;
}

/** Límites de los medios del cliente (sección 5.3 del plan de la etapa 2.5). */
export const MEDIA_LIMITS = {
  videoSeconds: 15,
  videoBytes: 6 * 1024 * 1024,
  imageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  videoTypes: ['video/mp4', 'video/webm'],
} as const;

/** Motivos por los que un archivo no se acepta. El Estudio los traduce a texto. */
export type MediaFileError =
  'empty' | 'unsupported-format' | 'too-large' | 'too-long' | 'unknown-duration';

export interface MediaFileInput {
  kind: MediaKind;
  sizeBytes: number;
  /** Solo videos. */
  durationSeconds?: number;
  mimeType: string;
}

export interface MediaFileResult {
  ok: boolean;
  errors: MediaFileError[];
}

/**
 * Revisa un archivo antes de aceptarlo: formato (JPG, PNG, WebP; MP4, WebM) y,
 * en videos, peso (≤ 6 MB) y duración (≤ 15 s). Devuelve códigos, no textos.
 */
export function validateMediaFile(file: MediaFileInput): MediaFileResult {
  const errors: MediaFileError[] = [];
  // `video/mp4; codecs="avc1"` cuenta como `video/mp4`; `image/jpg` como `image/jpeg`.
  const base = (file.mimeType.split(';')[0] ?? '').trim().toLowerCase();
  const type = base === 'image/jpg' ? 'image/jpeg' : base;
  const allowed: readonly string[] =
    file.kind === 'video' ? MEDIA_LIMITS.videoTypes : MEDIA_LIMITS.imageTypes;

  if (!(file.sizeBytes > 0)) errors.push('empty');
  if (!allowed.includes(type)) errors.push('unsupported-format');
  if (file.kind === 'video') {
    if (file.sizeBytes > MEDIA_LIMITS.videoBytes) errors.push('too-large');
    const duration = file.durationSeconds;
    if (typeof duration !== 'number' || !Number.isFinite(duration) || duration <= 0) {
      errors.push('unknown-duration');
    } else if (duration > MEDIA_LIMITS.videoSeconds + 0.05) {
      // Medio fotograma de margen: los videos de "15 s" rara vez miden 15.000.
      errors.push('too-long');
    }
  }
  return { ok: errors.length === 0, errors };
}

/** `object-position` a partir del punto focal (0–1). Sin punto focal, el centro. */
export function focalToObjectPosition(focal: { x: number; y: number } | undefined): string {
  if (!focal || !Number.isFinite(focal.x) || !Number.isFinite(focal.y)) return '50% 50%';
  const percent = (value: number) => `${Math.round(clamp(value) * 1000) / 10}%`;
  return `${percent(focal.x)} ${percent(focal.y)}`;
}

export interface Aspect {
  width: number;
  height: number;
  /** Ancho entre alto. */
  ratio: number;
  /** Valor para la propiedad CSS `aspect-ratio`: `"4 / 5"`. */
  css: string;
}

/** Lee `"4:5"`, `"3/2"`, `"16x9"` o `"1.5"`. Devuelve `null` si no es una proporción válida. */
export function parseAspect(value: string | undefined | null): Aspect | null {
  if (!value) return null;
  const match = /^\s*(\d+(?:\.\d+)?)\s*(?:[:/x×]\s*(\d+(?:\.\d+)?))?\s*$/i.exec(value);
  if (!match) return null;
  const width = Number(match[1]);
  const height = match[2] === undefined ? 1 : Number(match[2]);
  if (!(width > 0) || !(height > 0)) return null;
  return { width, height, ratio: width / height, css: `${width} / ${height}` };
}

export interface AutoplayInput {
  level: MotionLevel;
  /** Modo ligero de la pieza. */
  lite?: boolean;
  /** `navigator.connection.saveData`. */
  saveData?: boolean;
  /** `navigator.connection.effectiveType`: `"4g"`, `"3g"`, `"2g"`, `"slow-2g"`. */
  effectiveType?: string;
}

/**
 * `true` si un video puede reproducirse solo al entrar en pantalla. Nunca en
 * `minimo`, en modo ligero, con ahorro de datos ni en redes 2G o 3G: ahí se
 * queda el póster y el invitado decide con el botón.
 */
export function shouldAutoplay({ level, lite, saveData, effectiveType }: AutoplayInput): boolean {
  if (level === 'minimo' || lite || saveData) return false;
  if (effectiveType && /(^|-)[23]g$/.test(effectiveType)) return false;
  return true;
}

/** `true` si el medio se puede pintar: tiene dirección y, si es video, póster. */
export function isPlayable(media: MediaItem | undefined | null): media is MediaItem {
  if (!media || !media.src) return false;
  return media.kind === 'image' || Boolean(media.poster);
}

export type PipCorner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export interface PipInput {
  /** Caja del medio cuando queda fijado, relativa a la ventana. */
  frame: { left: number; top: number; width: number; height: number };
  viewport: { width: number; height: number };
  corner?: PipCorner;
  /** Ancho final de la miniatura, en píxeles. */
  width: number;
  /** Separación del borde de la ventana. */
  margin?: number;
}

export interface PipTransform {
  x: number;
  y: number;
  scale: number;
  /** `transform-origin` con el que se calcularon `x` e `y`. */
  origin: string;
}

/**
 * Transformación que lleva el medio fijado hasta una esquina de la ventana,
 * encogido a `width` píxeles de ancho. Solo `transform`: no cambia el tamaño real.
 */
export function pipTransform({
  frame,
  viewport,
  corner = 'bottom-right',
  width,
  margin = 16,
}: PipInput): PipTransform {
  const scale = frame.width > 0 ? clamp(width / frame.width, 0.05, 1) : 1;
  const right = corner.endsWith('right');
  const bottom = corner.startsWith('bottom');
  // El origen es la misma esquina: al encoger, esa esquina del medio no se mueve.
  const cornerX = right ? frame.left + frame.width : frame.left;
  const cornerY = bottom ? frame.top + frame.height : frame.top;
  const targetX = right ? viewport.width - margin : margin;
  const targetY = bottom ? viewport.height - margin : margin;
  return {
    x: Math.round(targetX - cornerX),
    y: Math.round(targetY - cornerY),
    scale,
    origin: `${right ? '100%' : '0%'} ${bottom ? '100%' : '0%'}`,
  };
}

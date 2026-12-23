import { isLocale, type Locale } from '@/i18n/locales';

import type { PreviewPiece, PreviewState, StudioDraft } from './types';

/**
 * Mensajes entre el Estudio y su vista previa.
 *
 * La vista previa es la pieza real dentro de un `<iframe>` del mismo origen
 * (`/preview/estudio`). El Estudio le manda el borrador con `postMessage` cada
 * vez que cambia y la pieza se vuelve a pintar al instante, sin recargar. La
 * vista previa contesta cuando está lista y cuando el invitado de prueba cambia
 * de idioma o de pieza desde dentro.
 */

/** Dirección de la vista previa. Queda fuera del proxy de idiomas y de los buscadores. */
export const PREVIEW_PATH = '/preview/estudio';

/** Parámetro con la colección que el Estudio va a mostrar (evita un parpadeo al cambiar). */
export const PREVIEW_COLLECTION_PARAM = 'c';

/** Del Estudio a la vista previa: todo lo necesario para pintar. */
export interface PreviewStateMessage {
  type: 'studio:state';
  draft: StudioDraft;
  preview: PreviewState;
}

/** De la vista previa al Estudio. */
export type PreviewEventMessage =
  | { type: 'studio:ready' }
  | { type: 'studio:locale'; locale: Locale }
  | { type: 'studio:piece'; piece: PreviewPiece };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const PIECES: readonly string[] = ['invitation', 'site', 'album'];

export function isPreviewPiece(value: unknown): value is PreviewPiece {
  return typeof value === 'string' && PIECES.includes(value);
}

/** `true` si el mensaje trae la forma de un estado (el borrador se valida aparte). */
export function isPreviewStateMessage(value: unknown): value is PreviewStateMessage {
  return (
    isRecord(value) &&
    value.type === 'studio:state' &&
    isRecord(value.draft) &&
    isRecord(value.preview)
  );
}

export function parsePreviewEvent(value: unknown): PreviewEventMessage | null {
  if (!isRecord(value)) return null;
  if (value.type === 'studio:ready') return { type: 'studio:ready' };
  if (value.type === 'studio:locale' && isLocale(value.locale)) {
    return { type: 'studio:locale', locale: value.locale };
  }
  if (value.type === 'studio:piece' && isPreviewPiece(value.piece)) {
    return { type: 'studio:piece', piece: value.piece };
  }
  return null;
}

/** Fragmento con el que una pieza enlaza a otra dentro de la vista previa: `#pieza-site`. */
export const pieceHash = (piece: PreviewPiece): string => `#pieza-${piece}`;

/** Pieza a la que apunta un fragmento de la vista previa, si es uno de los suyos. */
export function pieceFromHash(hash: string): PreviewPiece | null {
  const match = /^#pieza-(\w+)$/.exec(hash);
  return match && isPreviewPiece(match[1]) ? match[1] : null;
}

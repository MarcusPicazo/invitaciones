import type { Locale } from '@/i18n/locales';

import type { CollectionSlug } from './registry';
import type { EventType, PieceId } from './schema';
import type { CollectionManifest, CollectionSample, EventDataInput, SampleGuest } from './types';

/**
 * Piezas que se pueden ver en la demo. El álbum es, por ahora, una vista estática
 * con imágenes de muestra (el real llega en la etapa 8) y solo existe en las
 * colecciones que lo declaran en su manifiesto.
 */
export const DEMO_PIECES = ['invitation', 'site', 'album'] as const satisfies readonly PieceId[];

export type DemoPiece = (typeof DEMO_PIECES)[number];

export function isDemoPiece(value: unknown): value is DemoPiece {
  return typeof value === 'string' && (DEMO_PIECES as readonly string[]).includes(value);
}

/**
 * Dirección de la demo a pantalla completa de una pieza. Con `eventType`, la de
 * otro tipo de evento que la colección admita: `/demo/en/quince-vueltas/invitation/sweet16`.
 */
export function demoHref(
  locale: Locale,
  slug: CollectionSlug,
  piece: DemoPiece,
  eventType?: EventType,
): string {
  return `/demo/${locale}/${slug}/${piece}${eventType ? `/${eventType}` : ''}`;
}

/**
 * Tipos de evento con demo propia: todos los que admite la colección menos el
 * primero, que es el de la demo principal.
 */
export function demoEventVariants(manifest: Pick<CollectionManifest, 'eventTypes'>): EventType[] {
  return manifest.eventTypes.slice(1);
}

/** Datos e invitados de ejemplo para un tipo de evento de la colección. */
export function sampleFor(
  sample: CollectionSample,
  eventType?: EventType,
): { data: EventDataInput; guests: SampleGuest[] } {
  if (!eventType || eventType === sample.data.type) return sample;
  const variant = sample.variants?.[eventType];
  return {
    data: variant?.data ?? { ...sample.data, type: eventType },
    guests: variant?.guests ?? sample.guests,
  };
}

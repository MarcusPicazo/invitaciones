import type { Locale } from '@/i18n/locales';

import type { CollectionSlug } from './registry';
import type { PieceId } from './schema';

/** Piezas que ya se pueden ver en la demo. El álbum llega en la etapa 8. */
export const DEMO_PIECES = ['invitation', 'site'] as const satisfies readonly PieceId[];

export type DemoPiece = (typeof DEMO_PIECES)[number];

export function isDemoPiece(value: unknown): value is DemoPiece {
  return typeof value === 'string' && (DEMO_PIECES as readonly string[]).includes(value);
}

/** Dirección de la demo a pantalla completa de una pieza. */
export function demoHref(locale: Locale, slug: CollectionSlug, piece: DemoPiece): string {
  return `/demo/${locale}/${slug}/${piece}`;
}

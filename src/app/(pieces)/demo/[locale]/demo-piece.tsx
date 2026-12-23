import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { collectionPaletteIds } from '@/collections/_contract/appearance';
import { DemoPieceHost } from '@/collections/_contract/DemoPieceHost';
import {
  demoEventVariants,
  demoHref,
  isDemoPiece,
  sampleFor,
  type DemoPiece,
} from '@/collections/_contract/demo';
import {
  collectionHasPiece,
  getCollection,
  isCollectionSlug,
  type CollectionSlug,
} from '@/collections/_contract/registry';
import { parseEventData, type EventType } from '@/collections/_contract/schema';
import { isLocale, locales, type Locale } from '@/i18n/locales';

/**
 * Lo que comparten las dos rutas de demo: la principal
 * (`/demo/<idioma>/<colección>/<pieza>`) y la de otro tipo de evento
 * (`…/<pieza>/<tipo>`, por ejemplo `…/invitation/sweet16`).
 */
export interface DemoTarget {
  locale: Locale;
  slug: CollectionSlug;
  piece: DemoPiece;
  /** Solo en la ruta de otro tipo de evento. */
  eventType?: EventType;
}

/** Valida los segmentos de la dirección. Devuelve `null` si la demo no existe. */
export function resolveDemo(params: {
  locale: string;
  slug: string;
  piece: string;
  event?: string;
}): DemoTarget | null {
  const { locale, slug, piece, event } = params;
  if (!isLocale(locale) || !isCollectionSlug(slug) || !isDemoPiece(piece)) return null;
  if (!collectionHasPiece(slug, piece)) return null;
  if (event === undefined) return { locale, slug, piece };
  const eventType = demoEventVariants(getCollection(slug).manifest).find(
    (candidate) => candidate === event,
  );
  return eventType ? { locale, slug, piece, eventType } : null;
}

export async function demoMetadata(target: DemoTarget | null): Promise<Metadata> {
  if (!target) return {};
  const { locale, slug, piece, eventType } = target;
  const tPieces = await getTranslations({ locale, namespace: 'Pieces' });
  const tTypes = await getTranslations({ locale, namespace: 'EventTypes' });
  const { manifest } = getCollection(slug);
  const parts = [manifest.name[locale], tPieces(piece)];
  if (eventType) parts.push(tTypes(eventType));
  return { title: parts.join(' · '), description: manifest.description[locale] };
}

export async function DemoPieceView({ target }: { target: DemoTarget }) {
  const { locale, slug, piece, eventType } = target;

  const { manifest, loadSample } = getCollection(slug);
  const sample = sampleFor(await loadSample(), eventType);
  const data = parseEventData(sample.data);

  const hrefs = Object.fromEntries(
    locales.map((candidate) => [
      candidate,
      {
        self: demoHref(candidate, slug, piece, eventType),
        invitation: collectionHasPiece(slug, 'invitation')
          ? demoHref(candidate, slug, 'invitation', eventType)
          : undefined,
        site: collectionHasPiece(slug, 'site')
          ? demoHref(candidate, slug, 'site', eventType)
          : undefined,
        album: collectionHasPiece(slug, 'album')
          ? demoHref(candidate, slug, 'album', eventType)
          : undefined,
      },
    ]),
  ) as Record<Locale, { self: string; invitation?: string; site?: string; album?: string }>;

  // Enlace discreto del final de la invitación, en cada idioma.
  const branding = Object.fromEntries(
    await Promise.all(
      locales.map(async (candidate) => {
        const t = await getTranslations({ locale: candidate, namespace: 'Common' });
        return [candidate, { label: t('createYours'), href: `/${candidate}` }] as const;
      }),
    ),
  ) as Record<Locale, { label: string; href: string }>;

  return (
    <DemoPieceHost
      collection={slug}
      piece={piece}
      data={data}
      initialLocale={data.locales.includes(locale) ? locale : data.primaryLocale}
      guests={sample.guests}
      palettes={collectionPaletteIds(manifest)}
      fontPairs={manifest.fontPairs}
      motionLevels={manifest.motionLevels}
      customAccent={manifest.customAccent}
      branding={branding}
      hrefs={hrefs}
    />
  );
}

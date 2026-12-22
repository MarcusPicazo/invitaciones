import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { DemoPieceHost } from '@/collections/_contract/DemoPieceHost';
import { DEMO_PIECES, demoHref, isDemoPiece } from '@/collections/_contract/demo';
import {
  collectionHasPiece,
  collectionSlugs,
  getCollection,
  isCollectionSlug,
} from '@/collections/_contract/registry';
import { parseEventData } from '@/collections/_contract/schema';
import { isLocale, locales, type Locale } from '@/i18n/locales';

type Props = PageProps<'/demo/[locale]/[slug]/[piece]'>;

export function generateStaticParams() {
  return collectionSlugs.flatMap((slug) =>
    DEMO_PIECES.filter((piece) => collectionHasPiece(slug, piece)).map((piece) => ({
      slug,
      piece,
    })),
  );
}

async function resolve(params: Props['params']) {
  const { locale, slug, piece } = await params;
  if (!isLocale(locale) || !isCollectionSlug(slug) || !isDemoPiece(piece)) return null;
  if (!collectionHasPiece(slug, piece)) return null;
  return { locale, slug, piece };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  const t = await getTranslations({ locale: found.locale, namespace: 'Pieces' });
  const { manifest } = getCollection(found.slug);
  return {
    title: `${manifest.name[found.locale]} · ${t(found.piece)}`,
    description: manifest.description[found.locale],
  };
}

export default function DemoPiecePage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <DemoPiece params={params} />
    </Suspense>
  );
}

async function DemoPiece({ params }: Pick<Props, 'params'>) {
  const found = await resolve(params);
  if (!found) notFound();
  const { locale, slug, piece } = found;

  const { manifest, loadSample } = getCollection(slug);
  const sample = await loadSample();
  const data = parseEventData(sample.data);

  const hrefs = Object.fromEntries(
    locales.map((candidate) => [
      candidate,
      {
        self: demoHref(candidate, slug, piece),
        invitation: collectionHasPiece(slug, 'invitation')
          ? demoHref(candidate, slug, 'invitation')
          : undefined,
        site: collectionHasPiece(slug, 'site') ? demoHref(candidate, slug, 'site') : undefined,
      },
    ]),
  ) as Record<Locale, { self: string; invitation?: string; site?: string }>;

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
      palettes={manifest.palettes.map((palette) => palette.id)}
      eventTypes={manifest.eventTypes}
      branding={branding}
      hrefs={hrefs}
    />
  );
}

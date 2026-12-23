import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { collectionSlugs, getCollection, isCollectionSlug } from '@/collections/_contract/registry';
import { defaultCollectionPalette } from '@/collections/_contract/types';
import { brand } from '@/config/brand';
import { toLocale } from '@/i18n/locales';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og/render';

export const alt = brand.name;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return collectionSlugs.map((slug) => ({ slug }));
}

/** Imagen al compartir una colección: su nombre con los colores de su paleta. */
export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isCollectionSlug(slug)) notFound();
  const locale = toLocale(rawLocale);
  const { manifest } = getCollection(slug);
  const tTypes = await getTranslations({ locale, namespace: 'EventTypes' });

  const palette = defaultCollectionPalette(manifest);
  const swatches = palette?.swatches ?? [];
  // En una paleta propia los colores de muestra van del más oscuro al acento;
  // en una de la biblioteca, la tinta va primero y el acento tiene nombre.
  const background = swatches[0] ?? '#0c0a09';
  const accent = palette?.tokens?.accentOnInk ?? swatches.at(-1) ?? '#e3b04b';

  return renderOgImage({
    kicker: manifest.eventTypes.map((type) => tTypes(type)).join(' · '),
    title: manifest.name[locale],
    subtitle: manifest.tagline[locale],
    colors: { background, foreground: '#f6f1e8', accent },
  });
}

import type { Metadata, ResolvingMetadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import type { CSSProperties } from 'react';

import { demoHref } from '@/collections/_contract/demo';
import { collectionSlugs, getCollection } from '@/collections/_contract/registry';
import { STYLE_TAGS } from '@/collections/_contract/types';
import type { CatalogCardData } from '@/components/site/catalog/CatalogCard';
import { CatalogGrid } from '@/components/site/catalog/CatalogGrid';
import { PillMode } from '@/components/site/PillMode';
import { toLocale } from '@/i18n/locales';
import { mediaTagFor, sitePalettes } from '@/lib/site/catalog';
import { estimateEm } from '@/lib/site/fit-text';
import { pageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Collections');
  return pageMetadata({
    parent,
    locale,
    href: '/colecciones',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/**
 * Catálogo · una palabra gigante, chips de filtro y las colecciones como
 * teléfonos que se encienden al enfocarlas (sección 4 de
 * `docs/ETAPA-2-5-SITIO.md`). El servidor resuelve textos, paletas y acentos;
 * al navegador solo viaja lo que cada tarjeta pinta.
 */
export default async function CollectionsPage() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Collections');
  const tTypes = await getTranslations('EventTypes');
  const tPieces = await getTranslations('Pieces');
  const collections = collectionSlugs.map((slug) => ({
    slug,
    manifest: getCollection(slug).manifest,
  }));

  // Solo se ofrecen los filtros que ya tienen alguna colección.
  const types = [...new Set(collections.flatMap(({ manifest }) => manifest.eventTypes))];
  const styles = STYLE_TAGS.filter((tag) =>
    collections.some(({ manifest }) => manifest.style.includes(tag)),
  );

  const cards = collections.map<CatalogCardData>(({ slug, manifest }, index) => {
    const name = manifest.name[locale];
    const thumbnail = manifest.thumbnails[locale].invitation;
    return {
      slug,
      index: String(index + 1).padStart(2, '0'),
      name,
      tagline: manifest.tagline[locale],
      typesLine: manifest.eventTypes.map((type) => tTypes(type)).join(' · '),
      mediaLabel: t(`media.${mediaTagFor(manifest.mediaSlots)}`),
      types: manifest.eventTypes,
      styles: manifest.style,
      demo: demoHref(locale, slug, 'invitation'),
      frameTitle: t('frameTitle', { piece: tPieces('invitation'), collection: name }),
      poster: thumbnail
        ? {
            ...thumbnail,
            alt: t('thumbnailAlt', { piece: tPieces('invitation'), collection: name }),
          }
        : undefined,
      palettes: sitePalettes(manifest, locale),
      paletteGroupLabel: t('paletteGroup', { collection: name }),
    };
  });

  const word = t('word');
  const total = cards.length;

  return (
    <section className="st-cat" aria-labelledby="catalogo-titulo">
      <PillMode mode="create" />
      <span className="st-cat__velo velo-vivo" aria-hidden="true" />
      <header className="st-cat__cabeza">
        <p className="voz-mono st-cat__kicker">
          <span>{String(total).padStart(2, '0')}</span>
          <span>{types.map((type) => tTypes(type)).join(' · ')}</span>
        </p>
        <h1
          id="catalogo-titulo"
          className="st-cat__titulo titular-gigante"
          style={{ '--ancho': Number((estimateEm(`${word}.`) * 1.05).toFixed(3)) } as CSSProperties}
        >
          <span className="st-cat__sube">
            <span className="st-cat__palabra">{word}</span>
            <em className="st-cat__punto" aria-hidden="true">
              .
            </em>
          </span>
        </h1>
        <p className="st-cat__bajada">{t('lede')}</p>
      </header>

      <CatalogGrid
        cards={cards}
        events={types.map((type) => ({ id: type, label: tTypes(type) }))}
        styles={styles.map((tag) => ({ id: tag, label: t(`styles.${tag}`) }))}
        labels={{
          eventGroup: t('filterLabel'),
          styleGroup: t('styleLabel'),
          eventKicker: t('filterEvent'),
          styleKicker: t('filterStyle'),
          allEvents: t('filterAll'),
          allStyles: t('allStyles'),
          empty: t('empty'),
          clear: t('clear'),
          counts: Array.from({ length: total + 1 }, (_, count) => t('count', { count, total })),
        }}
      />
    </section>
  );
}

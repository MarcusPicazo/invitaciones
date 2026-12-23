import type { Metadata, ResolvingMetadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { listCollections } from '@/collections/_contract/registry';
import { CollectionCard } from '@/components/site/CollectionCard';
import { CollectionFilter } from '@/components/site/CollectionFilter';
import { richEm, SectionHeading } from '@/components/site/SectionHeading';
import { toLocale } from '@/i18n/locales';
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

export default async function CollectionsPage() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Collections');
  const tTypes = await getTranslations('EventTypes');
  const collections = listCollections();

  // Solo se ofrecen como filtro los tipos de evento que ya tienen alguna colección.
  const types = [...new Set(collections.flatMap((manifest) => manifest.eventTypes))];

  return (
    <section className="wrap flex flex-col gap-12 py-16 md:py-24">
      <SectionHeading
        as="h1"
        kicker={t('kicker')}
        title={t.rich('title', richEm)}
        lede={t('lede')}
      />
      <CollectionFilter
        label={t('filterLabel')}
        allLabel={t('filterAll')}
        emptyLabel={t('empty')}
        options={types.map((type) => ({ id: type, label: tTypes(type) }))}
        cards={collections.map((manifest, index) => ({
          slug: manifest.slug,
          types: manifest.eventTypes,
          card: (
            <CollectionCard
              manifest={manifest}
              locale={locale}
              eager={index < 2}
              headingLevel="h2"
            />
          ),
        }))}
      />
    </section>
  );
}

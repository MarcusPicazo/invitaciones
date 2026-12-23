import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { collectionSlugs, getCollection, isCollectionSlug } from '@/collections/_contract/registry';
import { StudioRoute } from '@/components/studio/StudioRoute';
import { isLocale } from '@/i18n/locales';
import { pageMetadata } from '@/lib/seo/metadata';

type Props = PageProps<'/[locale]/estudio/[collection]'>;

export function generateStaticParams() {
  return collectionSlugs.map((collection) => ({ collection }));
}

async function resolve(params: Props['params']) {
  const { locale, collection } = await params;
  if (!isLocale(locale) || !isCollectionSlug(collection)) return null;
  return { locale, collection };
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  const t = await getTranslations('Studio');
  const name = getCollection(found.collection).manifest.name[found.locale];
  return {
    ...(await pageMetadata({
      parent,
      locale: found.locale,
      href: { pathname: '/estudio/[collection]', params: { collection: found.collection } },
      title: t('metaTitleCollection', { collection: name }),
      description: t('metaDescription'),
    })),
    robots: { index: false, follow: false },
  };
}

export default function StudioCollectionPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <StudioCollection params={params} />
    </Suspense>
  );
}

async function StudioCollection({ params }: Pick<Props, 'params'>) {
  const found = await resolve(params);
  if (!found) notFound();
  return <StudioRoute locale={found.locale} collection={found.collection} />;
}

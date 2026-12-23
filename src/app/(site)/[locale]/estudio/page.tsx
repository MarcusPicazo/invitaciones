import type { Metadata, ResolvingMetadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { StudioRoute } from '@/components/studio/StudioRoute';
import { toLocale } from '@/i18n/locales';
import { pageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Studio');
  return {
    ...(await pageMetadata({
      parent,
      locale,
      href: '/estudio',
      title: t('metaTitle'),
      description: t('metaDescription'),
    })),
    robots: { index: false, follow: false },
  };
}

/** Estudio sin colección en la dirección: abre el paso "Colección". */
export default async function StudioPage() {
  const locale = toLocale(await getLocale());
  return <StudioRoute locale={locale} collection={null} />;
}

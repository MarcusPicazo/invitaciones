import type { Metadata, ResolvingMetadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { LegalPage } from '@/components/site/LegalPage';
import { privacy } from '@/content/legal/privacy';
import { toLocale } from '@/i18n/locales';
import { pageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Legal');
  return pageMetadata({
    parent,
    locale,
    href: '/privacidad',
    title: t('privacyTitle'),
    description: privacy.documents[locale].intro,
  });
}

export default async function Page() {
  const t = await getTranslations('Legal');
  return <LegalPage title={t('privacyTitle')} content={privacy} />;
}

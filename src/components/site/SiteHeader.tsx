import { getLocale, getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import { localeNames, locales, toLocale, type Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { BrandMark } from './BrandMark';
import { LocaleSwitcher } from './LocaleSwitcher';

export async function SiteHeader() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Common');

  const switchLabels = Object.fromEntries(
    locales.map((code) => [code, t('switchTo', { language: localeNames[code] })]),
  ) as Record<Locale, string>;

  return (
    <header className="wrap flex items-center justify-between gap-4 py-4">
      <Link href="/" aria-label={brand.name} className="inline-flex min-h-11 items-center">
        <BrandMark />
      </Link>
      <LocaleSwitcher current={locale} label={t('language')} switchLabels={switchLabels} />
    </header>
  );
}

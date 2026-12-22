import { getLocale, getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import { localeNames, locales, toLocale, type Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { BrandMark } from './BrandMark';
import { LocaleSwitcher } from './LocaleSwitcher';

const NAV = [
  { href: '/colecciones', key: 'collections' },
  { href: '/precios', key: 'pricing' },
] as const;

export async function SiteHeader() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Common');
  const tNav = await getTranslations('Nav');

  const switchLabels = Object.fromEntries(
    locales.map((code) => [code, t('switchTo', { language: localeNames[code] })]),
  ) as Record<Locale, string>;

  return (
    <header className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4">
      <Link href="/" aria-label={brand.name} className="inline-flex min-h-11 items-center">
        <BrandMark />
      </Link>
      <nav aria-label={t('mainNav')} className="order-3 w-full sm:order-none sm:ml-auto sm:w-auto">
        <ul className="flex gap-6">
          {NAV.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className="label-caps text-paper-2 hover:text-gold-2 inline-flex min-h-11 items-center transition-colors"
              >
                {tNav(item.key)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <LocaleSwitcher current={locale} label={t('language')} switchLabels={switchLabels} />
    </header>
  );
}

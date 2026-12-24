import { getLocale, getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import { localeNames, locales, toLocale, type Locale } from '@/i18n/locales';

import { NavPill } from './NavPill';
import { Wordmark } from './Wordmark';

/**
 * La píldora de navegación con sus textos ya traducidos (servidor). Va una vez
 * en el layout de `(web)`. Cómo declara una página su modo: ver `PillMode.tsx`.
 */
export async function SitePill() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Common');
  const tNav = await getTranslations('Nav');

  const switchTo = Object.fromEntries(
    locales.map((code) => [code, t('switchTo', { language: localeNames[code] })]),
  ) as Record<Locale, string>;

  return (
    <NavPill
      locale={locale}
      brand={<Wordmark />}
      links={[
        { href: '/colecciones', label: tNav('collections') },
        { href: '/precios', label: tNav('pricing') },
        { href: '/estudio', label: t('createYours') },
      ]}
      labels={{
        home: tNav('home', { brand: brand.name }),
        menu: tNav('menu'),
        close: tNav('closeMenu'),
        mainNav: t('mainNav'),
        createYours: t('createYours'),
        personalize: tNav('personalize'),
        language: t('language'),
        switchTo,
        animations: tNav('animations'),
        on: tNav('on'),
        off: tNav('off'),
      }}
    />
  );
}

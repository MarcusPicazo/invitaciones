import { getLocale, getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import { localeNames, locales, toLocale, type Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { LocaleSwitcher } from './LocaleSwitcher';
import { SiteMotionToggle } from './SiteMotion';
import { Wordmark } from './Wordmark';

/** Año fijo de arranque: evita leer el reloj al renderizar páginas estáticas. */
const COPYRIGHT_YEAR = 2026;

const NAV = [
  { href: '/colecciones', key: 'collections' },
  { href: '/precios', key: 'pricing' },
  { href: '/privacidad', key: 'privacy' },
  { href: '/terminos', key: 'terms' },
] as const;

const LINK =
  'text-marfil-2 hover:text-oro inline-flex min-h-11 items-center text-sm transition-colors';

/**
 * Pie del sitio: sobrio y funcional (enlaces, idioma e interruptor de
 * animaciones). Sin JavaScript es además la navegación completa del sitio.
 */
export async function SiteFooter() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Footer');
  const tNav = await getTranslations('Nav');
  const tCommon = await getTranslations('Common');

  const switchTo = Object.fromEntries(
    locales.map((code) => [code, tCommon('switchTo', { language: localeNames[code] })]),
  ) as Record<Locale, string>;

  return (
    <footer className="border-raya border-t pb-24 md:pb-0">
      <div className="wrap flex flex-col gap-10 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex max-w-sm flex-col gap-3">
          <Link href="/" aria-label={tNav('home', { brand: brand.name })} className="self-start">
            <Wordmark draw="none" className="text-[2rem]!" />
          </Link>
          <p className="voz-mono text-marfil-2/80">{brand.tagline[locale]}</p>
        </div>
        <nav aria-label={t('nav')}>
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {NAV.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className={LINK}>
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${brand.contactEmail}`} className={LINK}>
                {t('contact')}
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-4 pb-8">
        <p className="voz-mono text-marfil-2/70">
          {t('rights', { year: COPYRIGHT_YEAR, brand: brand.name })}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <SiteMotionToggle label={tNav('animations')} on={tNav('on')} off={tNav('off')} />
          <LocaleSwitcher current={locale} label={tCommon('language')} switchLabels={switchTo} />
        </div>
      </div>
    </footer>
  );
}

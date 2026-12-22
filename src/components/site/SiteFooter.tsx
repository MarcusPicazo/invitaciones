import { getLocale, getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import { toLocale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { BrandMark } from './BrandMark';

/** Año fijo de arranque: evita leer el reloj al renderizar páginas estáticas. */
const COPYRIGHT_YEAR = 2026;

const NAV = [
  { href: '/colecciones', key: 'collections' },
  { href: '/precios', key: 'pricing' },
  { href: '/privacidad', key: 'privacy' },
  { href: '/terminos', key: 'terms' },
] as const;

export async function SiteFooter() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Footer');
  const tNav = await getTranslations('Nav');

  return (
    <footer className="border-line border-t">
      <div className="wrap flex flex-col gap-8 py-12 md:flex-row md:items-start md:justify-between">
        <div className="flex max-w-sm flex-col gap-3">
          <BrandMark />
          <p className="text-muted text-sm">{brand.tagline[locale]}</p>
        </div>
        <nav aria-label={t('nav')}>
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {NAV.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  className="text-paper-2 hover:text-gold-2 inline-flex min-h-11 items-center text-sm transition-colors"
                >
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${brand.contactEmail}`}
                className="text-paper-2 hover:text-gold-2 inline-flex min-h-11 items-center text-sm transition-colors"
              >
                {t('contact')}
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <div className="wrap text-muted pb-8 text-sm">
        <p>{t('rights', { year: COPYRIGHT_YEAR, brand: brand.name })}</p>
      </div>
    </footer>
  );
}

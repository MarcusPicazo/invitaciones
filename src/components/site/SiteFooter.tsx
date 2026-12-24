import { getLocale, getTranslations } from 'next-intl/server';

import { brand } from '@/config/brand';
import { localeNames, locales, toLocale, type Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { FooterEgg } from './FooterEgg';
import { LocaleSwitcher } from './LocaleSwitcher';
import { SiteMotionToggle } from './SiteMotion';
import { SiteSoundToggle } from './SiteSoundToggle';
import { Wordmark } from './Wordmark';

/** Año fijo de arranque: evita leer el reloj al renderizar páginas estáticas. */
const COPYRIGHT_YEAR = 2026;

const NAV = [
  { href: '/', key: 'home' },
  { href: '/colecciones', key: 'collections' },
  { href: '/precios', key: 'pricing' },
  { href: '/privacidad', key: 'privacy' },
  { href: '/terminos', key: 'terms' },
] as const;

/**
 * Cierre del sitio (capítulo 7 de la portada y pie de todas las páginas): el
 * `Wordmark` gigante en line-art, que guarda una sorpresa (`FooterEgg`), los
 * enlaces, el idioma y los interruptores de animaciones y de sonido.
 *
 * Sin JavaScript es además la navegación completa del sitio.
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
    <footer id="cierre" className="st-cierre" data-capitulo="">
      <FooterEgg
        labels={{
          button: t('egg.button'),
          hint: t('egg.hint'),
          holding: t('egg.holding'),
          phrase: t('egg.phrase'),
        }}
      >
        <Wordmark size="xl" draw="manual" />
      </FooterEgg>

      <div className="st-cierre__fila">
        <p className="st-cierre__lema voz-mono">{brand.tagline[locale]}</p>
        <nav aria-label={t('nav')}>
          <ul className="st-cierre__enlaces">
            {NAV.map((item) => (
              <li key={item.key}>
                <Link href={item.href} className="st-cierre__enlace">
                  {item.key === 'home' ? t('home') : tNav(item.key)}
                </Link>
              </li>
            ))}
            <li>
              <a href={`mailto:${brand.contactEmail}`} className="st-cierre__enlace">
                {t('contact')}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="st-cierre__base">
        <p className="voz-mono text-marfil-2/70">
          {t('rights', { year: COPYRIGHT_YEAR, brand: brand.name })}
        </p>
        <div className="st-cierre__controles">
          <SiteMotionToggle label={tNav('animations')} on={tNav('on')} off={tNav('off')} />
          <SiteSoundToggle label={t('sound')} on={tNav('on')} off={tNav('off')} />
          <LocaleSwitcher current={locale} label={tCommon('language')} switchLabels={switchTo} />
        </div>
      </div>
    </footer>
  );
}

'use client';

import { useParams } from 'next/navigation';

import { Link, usePathname } from '@/i18n/navigation';
import { localeNames, locales, type Locale } from '@/i18n/locales';

interface LocaleSwitcherProps {
  current: Locale;
  /** Texto accesible del grupo, ya traducido en el servidor. */
  label: string;
  /** Texto accesible de cada opción ("Cambiar a English"), ya traducido. */
  switchLabels: Record<Locale, string>;
}

/**
 * Cambia de idioma conservando la página actual.
 * Recibe los textos ya traducidos para no mandar mensajes al navegador.
 */
export function LocaleSwitcher({ current, label, switchLabels }: LocaleSwitcherProps) {
  const pathname = usePathname();
  const params = useParams();

  return (
    <nav aria-label={label} className="border-line flex rounded-full border p-1">
      {locales.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            // @ts-expect-error -- `pathname` y `params` siempre corresponden a la ruta actual.
            href={{ pathname, params }}
            locale={locale}
            hrefLang={locale}
            aria-current={active ? 'true' : undefined}
            className={`label-caps inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 transition-colors ${
              active ? 'bg-paper text-ink' : 'text-paper hover:text-gold-2'
            }`}
          >
            {/* El nombre accesible empieza con lo que se ve ("EN"), para quien navega por voz. */}
            {locale.toUpperCase()}
            <span className="sr-only">
              {' · '}
              {active ? <span lang={locale}>{localeNames[locale]}</span> : switchLabels[locale]}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

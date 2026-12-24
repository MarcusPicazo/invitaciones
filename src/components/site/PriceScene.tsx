import { getTranslations } from 'next-intl/server';
import type { CSSProperties } from 'react';

import { Magnetic } from '@/collections/_runtime/motion-kit/Magnetic';
import {
  CURRENCIES,
  currencyForLocale,
  formatPrice,
  hasLaunchDiscount,
  INCLUDED_FEATURES,
  priceAmount,
  PRICES,
  PRODUCT,
  type Currency,
} from '@/config/pricing';
import type { Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';

import { Reveal } from './home/Reveal';
import { PriceStage, type PriceStageOption } from './PriceStage';

/**
 * `PriceScene` · la escena del precio (capítulo 6 de la portada y página de
 * precios). Un solo producto: numeral gigante que llega por *scramble* (Igloo)
 * hasta el precio vigente, conmutador USD/MXN con `aria-live`, lo que incluye
 * en cascada, la nota de los impresos y el botón al Estudio.
 *
 * ```tsx
 * <PriceScene locale={locale} />                       // portada: sobre papel, con enlace a precios
 * <PriceScene locale={locale} headingLevel="h1" detailsLink={false} />   // página de precios
 * <PriceScene locale={locale} tone="tinta" />           // sobre fondo oscuro
 * ```
 *
 * - Todos los montos salen de `src/config/pricing.ts` (precio vigente, precio
 *   normal tachado si hay descuento de lanzamiento, meses del álbum).
 * - `currency`: moneda con la que abre (por defecto, la del idioma).
 * - `tone`: `papel` (marfil, tinta encima; por defecto) o `tinta` (oscuro).
 *   La escena pinta su propio fondo: no necesita envoltorio.
 * - `headingLevel`: nivel del nombre del producto (`h2` por defecto).
 * - `detailsLink`: muestra "See what's included" hacia la página de precios.
 * - `id`, `className`: para anclarla o ajustarla desde la página.
 *
 * Es un `<article>` de servidor; lo interactivo (numeral y conmutador) es la
 * isla `PriceStage`. Sin JavaScript se lee el precio en la moneda del idioma.
 * Textos: `Pricing.*` y `Home.price.*`. Estilos: `.st-precio` en
 * `src/styles/sitio-portada.css` (hoja global: no hay que importar nada).
 */
export interface PriceSceneProps {
  locale: Locale;
  currency?: Currency;
  tone?: 'papel' | 'tinta';
  headingLevel?: 'h1' | 'h2' | 'h3';
  detailsLink?: boolean;
  id?: string;
  className?: string;
}

export async function PriceScene({
  locale,
  currency = currencyForLocale(locale),
  tone = 'papel',
  headingLevel: Heading = 'h2',
  detailsLink = true,
  id,
  className = '',
}: PriceSceneProps) {
  const t = await getTranslations('Pricing');
  const tPrice = await getTranslations('Home.price');
  const tCommon = await getTranslations('Common');

  const options = CURRENCIES.map<PriceStageOption>((code) => {
    const price = formatPrice(priceAmount(code), code, locale);
    return {
      id: code,
      code: code.toUpperCase(),
      name: t(`currencies.${code}`),
      price,
      regular: hasLaunchDiscount(code)
        ? t.rich('regularPrice', {
            price: formatPrice(PRICES.regular[code], code, locale),
            s: (chunks) => <s>{chunks}</s>,
          })
        : null,
      status: tPrice('status', { price, currency: code.toUpperCase() }),
    };
  });

  return (
    <article id={id} className={`st-precio ${className}`} data-tono={tone}>
      <Reveal className="st-precio__grid" amount={0.2}>
        <div className="st-precio__cifra">
          {hasLaunchDiscount(currency) ? (
            <p className="st-precio__sello voz-mono">{t('launchBadge')}</p>
          ) : null}
          <Heading className="st-precio__nombre voz-serif">{t('productName')}</Heading>
          <PriceStage
            options={options}
            defaultId={currency}
            labels={{ currency: t('currencyLabel'), perEvent: t('perEvent') }}
          />
          <p className="st-precio__gratis">{t('freeNote')}</p>
        </div>

        <ul className="st-precio__lista">
          {INCLUDED_FEATURES.map((feature, index) => (
            <li key={feature} className="st-precio__item" style={{ '--i': index } as CSSProperties}>
              <span className="st-precio__num voz-mono" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <p className="st-precio__item-titulo">{t(`features.${feature}.title`)}</p>
                <p className="st-precio__item-texto">
                  {t(`features.${feature}.text`, { months: PRODUCT.albumRetentionMonths })}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="st-precio__pie">
        <div className="st-precio__botones">
          {/* Magnético solo con puntero fino (Phantom.Land, Noomo). */}
          <Magnetic strength={0.3} max={18}>
            <Link href="/estudio" className="st-precio__cta label-caps">
              {tCommon('createYours')}
            </Link>
          </Magnetic>
          {detailsLink ? (
            <Link href="/precios" className="st-precio__detalle voz-mono">
              {tPrice('details')}
              <span aria-hidden="true"> →</span>
            </Link>
          ) : null}
        </div>
        <p className="st-precio__impresos voz-mono">{tPrice('printNote')}</p>
      </div>
    </article>
  );
}

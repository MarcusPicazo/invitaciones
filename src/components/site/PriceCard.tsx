import { getTranslations } from 'next-intl/server';

import {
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

interface PriceCardProps {
  locale: Locale;
  currency?: Currency;
  /** Nivel del título, según dónde se use la tarjeta. */
  headingLevel?: 'h2' | 'h3';
}

/** Tarjeta del producto único: precio vigente y lo que incluye. Todo sale de `pricing.ts`. */
export async function PriceCard({
  locale,
  currency = currencyForLocale(locale),
  headingLevel: Heading = 'h3',
}: PriceCardProps) {
  const t = await getTranslations('Pricing');
  const discounted = hasLaunchDiscount(currency);

  return (
    <article className="border-gold bg-ink-2 relative grid gap-10 rounded-[1.75rem] border p-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:gap-14 md:p-10">
      {discounted ? (
        <p className="label-caps bg-gold text-ink absolute -top-3 left-7 rounded-full px-3 py-1 whitespace-nowrap">
          {t('launchBadge')}
        </p>
      ) : null}

      <div className="flex flex-col gap-4">
        <Heading className="font-display text-3xl leading-none italic">{t('productName')}</Heading>
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-display text-7xl leading-none tracking-tight md:text-8xl">
            {formatPrice(priceAmount(currency), currency, locale)}
          </span>
          <span className="text-muted text-sm">
            {currency.toUpperCase()} · {t('perEvent')}
          </span>
        </p>
        {discounted ? (
          <p className="text-muted text-sm">
            {t.rich('regularPrice', {
              price: formatPrice(PRICES.regular[currency], currency, locale),
              s: (chunks) => <s>{chunks}</s>,
            })}
          </p>
        ) : null}
        <p className="text-paper-2 mt-2">{t('freeNote')}</p>
      </div>

      <ul className="flex flex-col">
        {INCLUDED_FEATURES.map((feature) => (
          <li
            key={feature}
            className="border-line flex gap-3 border-t py-4 first:border-t-0 first:pt-0 last:pb-0"
          >
            <span className="text-gold" aria-hidden="true">
              ✦
            </span>
            <div className="flex flex-col gap-1">
              <p className="text-paper">{t(`features.${feature}.title`)}</p>
              <p className="text-muted text-sm">
                {t(`features.${feature}.text`, { months: PRODUCT.albumRetentionMonths })}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}

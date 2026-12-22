import { getTranslations } from 'next-intl/server';

import { PLAN_IDS, PLANS, formatPrice, type Currency } from '@/config/plans';
import type { Locale } from '@/i18n/locales';
import { featureValue, planHighlights, POPULAR_PLAN } from '@/lib/pricing/plan-features';

import { featureLine } from './plan-labels';

/** Moneda que se muestra primero según el idioma: pesos en español, dólares en inglés. */
export function defaultCurrency(locale: Locale): Currency {
  return locale === 'es' ? 'mxn' : 'usd';
}

interface PlanCardsProps {
  locale: Locale;
  currency?: Currency;
  /** Nivel del título de cada plan, según dónde se use la lista. */
  headingLevel?: 'h2' | 'h3';
}

/** Tarjetas de los cuatro planes. Todo sale de `plans.ts`. */
export async function PlanCards({
  locale,
  currency = defaultCurrency(locale),
  headingLevel: Heading = 'h3',
}: PlanCardsProps) {
  const t = await getTranslations('Pricing');

  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {PLAN_IDS.map((id) => {
        const price = PLANS[id].price[currency];
        const popular = id === POPULAR_PLAN;
        return (
          <li
            key={id}
            className={`relative flex flex-col gap-5 rounded-[1.75rem] border p-7 ${
              popular ? 'border-gold bg-ink-2' : 'border-line'
            }`}
          >
            {popular ? (
              <span className="label-caps bg-gold text-ink absolute -top-3 left-7 rounded-full px-3 py-1 whitespace-nowrap">
                {t('popular')}
              </span>
            ) : null}
            <Heading className="font-display text-3xl leading-none italic">
              {t(`plans.${id}.name`)}
            </Heading>
            <p>
              <span className="font-display text-5xl leading-none tracking-tight">
                {formatPrice(price, currency, locale)}
              </span>
              <span className="text-muted ml-2 text-sm">
                {currency.toUpperCase()} · {t('perEvent')}
              </span>
            </p>
            <p className="text-paper-2">{t(`plans.${id}.pitch`)}</p>
            <ul className="border-line text-muted mt-auto flex flex-col gap-2 border-t pt-5 text-sm">
              {planHighlights(id).map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span className="text-gold" aria-hidden="true">
                    ✦
                  </span>
                  {featureLine(t, feature, featureValue(id, feature))}
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

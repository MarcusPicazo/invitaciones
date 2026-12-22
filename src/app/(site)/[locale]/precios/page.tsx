import type { Metadata, ResolvingMetadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { CurrencySwitch } from '@/components/site/CurrencySwitch';
import { defaultCurrency, PlanCards } from '@/components/site/PlanCards';
import { featureLabel, featureText } from '@/components/site/plan-labels';
import { richEm, SectionHeading } from '@/components/site/SectionHeading';
import { brand } from '@/config/brand';
import { CURRENCIES, CUSTOM_DESIGN_FROM, formatPrice, PLAN_IDS } from '@/config/plans';
import { toLocale } from '@/i18n/locales';
import { FEATURE_KEYS, featureValue, isIncluded } from '@/lib/pricing/plan-features';
import { pageMetadata } from '@/lib/seo/metadata';

export async function generateMetadata(
  _props: unknown,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Pricing');
  return pageMetadata({
    parent,
    locale,
    href: '/precios',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function PricingPage() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Pricing');
  const currency = defaultCurrency(locale);

  return (
    <>
      <section className="wrap flex flex-col gap-12 py-16 md:py-24">
        <SectionHeading
          as="h1"
          kicker={t('kicker')}
          title={t.rich('title', richEm)}
          lede={t('lede')}
        />
        <CurrencySwitch
          label={t('currencyLabel')}
          defaultId={currency}
          options={[currency, ...CURRENCIES.filter((id) => id !== currency)].map((id) => ({
            id,
            label: t(`currencies.${id}`),
            content: <PlanCards locale={locale} currency={id} headingLevel="h2" />,
          }))}
        />
        <p className="text-muted max-w-2xl text-sm">{t('note')}</p>
      </section>

      <section className="border-line border-t">
        <div className="wrap flex flex-col gap-10 py-16 md:py-24">
          <h2 className="font-display text-[clamp(2rem,5vw,3.5rem)] leading-none tracking-tight">
            {t('compareTitle')}
          </h2>
          {/* En celular la tabla se desliza de lado; la primera columna se queda fija. */}
          <div
            role="region"
            aria-label={t('compareCaption')}
            tabIndex={0}
            className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0"
          >
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <caption className="sr-only">{t('compareCaption')}</caption>
              <thead>
                <tr className="border-line border-b">
                  <th
                    scope="col"
                    className="label-caps text-muted bg-ink sticky left-0 py-4 pr-4 font-medium"
                  >
                    {t('feature')}
                  </th>
                  {PLAN_IDS.map((id) => (
                    <th
                      key={id}
                      scope="col"
                      className="font-display px-3 py-4 text-xl font-normal italic"
                    >
                      {t(`plans.${id}.name`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FEATURE_KEYS.map((feature) => (
                  <tr key={feature} className="border-line border-b">
                    <th
                      scope="row"
                      className="text-paper-2 bg-ink sticky left-0 max-w-[9.5rem] py-4 pr-4 font-normal md:max-w-none"
                    >
                      {featureLabel(t, feature)}
                    </th>
                    {PLAN_IDS.map((id) => {
                      const value = featureValue(id, feature);
                      return (
                        <td
                          key={id}
                          className={`px-3 py-4 ${isIncluded(value) ? 'text-paper' : 'text-muted'}`}
                        >
                          {featureText(t, value)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="bg-ink-2">
        <div className="wrap flex flex-col items-start gap-5 py-16 md:py-20">
          <h2 className="font-display text-[clamp(1.9rem,4.5vw,3rem)] leading-none tracking-tight italic">
            {t('customTitle')}
          </h2>
          <p className="text-paper-2 max-w-xl text-lg">
            {t('customText', {
              price: `${formatPrice(CUSTOM_DESIGN_FROM[currency], currency, locale)} ${currency.toUpperCase()}`,
            })}
          </p>
          <a
            href={`mailto:${brand.contactEmail}`}
            className="label-caps border-line text-paper hover:border-gold hover:text-gold-2 inline-flex min-h-12 items-center rounded-full border px-7 transition-colors"
          >
            {t('customCta', { email: brand.contactEmail })}
          </a>
        </div>
      </section>
    </>
  );
}

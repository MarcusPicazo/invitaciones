import type { Metadata, ResolvingMetadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { CurrencySwitch } from '@/components/site/CurrencySwitch';
import { PriceCard } from '@/components/site/PriceCard';
import { buttonClass, richEm, SectionHeading } from '@/components/site/SectionHeading';
import { CURRENCIES, currencyForLocale, PRODUCT } from '@/config/pricing';
import { Link } from '@/i18n/navigation';
import { toLocale } from '@/i18n/locales';
import { pageMetadata } from '@/lib/seo/metadata';

const STEPS = ['design', 'preview', 'publish'] as const;
const QUESTIONS = ['guests', 'subscription', 'languages', 'album'] as const;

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
  const currency = currencyForLocale(locale);
  const months = PRODUCT.albumRetentionMonths;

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
            content: <PriceCard locale={locale} currency={id} headingLevel="h2" />,
          }))}
        />
        <p className="text-muted max-w-2xl text-sm">{t('note')}</p>
      </section>

      {/* Cómo se paga */}
      <section className="border-line border-t">
        <div className="wrap flex flex-col gap-14 py-16 md:py-24">
          <SectionHeading kicker={t('how.kicker')} title={t.rich('how.title', richEm)} />
          <ol className="grid gap-10 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step} className="border-line flex flex-col gap-3 border-t pt-6">
                <span className="label-caps text-gold" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-2xl leading-tight">
                  {t(`how.steps.${step}.title`)}
                </h3>
                <p className="text-paper-2">{t(`how.steps.${step}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section className="bg-ink-2">
        <div className="wrap flex flex-col gap-10 py-16 md:py-20">
          <h2 className="font-display text-[clamp(1.9rem,4.5vw,3rem)] leading-none tracking-tight italic">
            {t('faq.title')}
          </h2>
          <dl className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            {QUESTIONS.map((question) => (
              <div key={question} className="border-line flex flex-col gap-2 border-t pt-5">
                <dt className="text-paper text-lg">{t(`faq.items.${question}.q`, { months })}</dt>
                <dd className="text-paper-2">{t(`faq.items.${question}.a`)}</dd>
              </div>
            ))}
          </dl>
          <Link href="/colecciones" className={`${buttonClass.primary} self-start`}>
            {t('cta')}
          </Link>
        </div>
      </section>
    </>
  );
}

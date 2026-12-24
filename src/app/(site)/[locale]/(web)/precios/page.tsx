import type { Metadata, ResolvingMetadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import type { CSSProperties } from 'react';

import { Faq } from '@/components/site/catalog/Faq';
import { NoScriptStyle } from '@/components/site/catalog/NoScriptStyle';
import { CurrencySwitch } from '@/components/site/CurrencySwitch';
import { PillMode } from '@/components/site/PillMode';
import { PriceCard } from '@/components/site/PriceCard';
import { CURRENCIES, currencyForLocale, PRODUCT } from '@/config/pricing';
import { Link } from '@/i18n/navigation';
import { toLocale } from '@/i18n/locales';
import { headlineEm } from '@/lib/site/fit-text';
import { pageMetadata } from '@/lib/seo/metadata';

/** Lo que te llevas, en el orden en que se cuenta. */
const GET = ['invitation', 'site', 'album', 'languages', 'changes'] as const;
const QUESTIONS = ['when', 'guests', 'subscription', 'languages', 'changes', 'album'] as const;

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

/**
 * Precio · un capítulo de papel (sección 6 de `docs/ETAPA-2-5-SITIO.md`): un
 * solo producto, qué te llevas y las preguntas en acordeón. Sin planes ni
 * tablas: es un solo precio.
 */
export default async function PricingPage() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Pricing');
  const currency = currencyForLocale(locale);
  const months = PRODUCT.albumRetentionMonths;

  // "One price. <em>Everything included.</em>": la palabra recta y su remate.
  const [word = '', flourish = ''] = String(t.raw('title'))
    .split(/<\/?em>/)
    .map((part) => part.trim());

  return (
    <div className="st-precio" data-flip-root="">
      <PillMode mode="create" />
      <NoScriptStyle />

      <header className="st-precio__cabeza">
        <p className="voz-mono">{t('kicker')}</p>
        <h1
          className="st-precio__titulo titular-gigante"
          style={
            { '--ancho': Number((headlineEm(word, flourish) * 1.32).toFixed(3)) } as CSSProperties
          }
        >
          <span className="st-precio__sube">
            {t.rich('title', { em: (chunks) => <em>{chunks}</em> })}
          </span>
        </h1>
        <p className="st-precio__bajada">{t('lede')}</p>
      </header>

      {/*
        ── ESCENA DEL PRECIO ────────────────────────────────────────────────
        Único punto de la página donde vive el precio. La sesión principal
        cambia este bloque entero por <PriceScene /> (precio con scramble y
        conmutador USD/MXN sobre papel) al unir las ramas.
      */}
      <section className="st-precio__tarjeta" data-precio-escena="">
        <CurrencySwitch
          label={t('currencyLabel')}
          defaultId={currency}
          options={[currency, ...CURRENCIES.filter((id) => id !== currency)].map((id) => ({
            id,
            label: t(`currencies.${id}`),
            content: <PriceCard locale={locale} currency={id} headingLevel="h2" />,
          }))}
        />
      </section>
      {/* ── FIN DE LA ESCENA DEL PRECIO ──────────────────────────────────── */}

      <section className="st-precio__llevas" aria-labelledby="precio-llevas">
        <p className="voz-mono">{t('get.kicker')}</p>
        <h2 id="precio-llevas" className="st-precio__subtitulo">
          {t.rich('get.title', { em: (chunks) => <em>{chunks}</em> })}
        </h2>
        <dl className="st-llevas">
          {GET.map((item, index) => (
            <div key={item} className="st-llevas__fila" style={{ '--i': index } as CSSProperties}>
              <span className="voz-mono st-llevas__num" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <dt>{t(`get.items.${item}.name`)}</dt>
              <dd>{t(`get.items.${item}.text`, { months })}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="st-precio__preguntas" aria-labelledby="precio-preguntas">
        <div className="st-precio__preguntas-cabeza">
          <p className="voz-mono">{t('faq.kicker')}</p>
          <h2 id="precio-preguntas" className="st-precio__subtitulo">
            <em>{t('faq.title')}</em>
          </h2>
        </div>
        <Faq
          items={QUESTIONS.map((question) => ({
            id: question,
            question: t(`faq.items.${question}.q`, { months }),
            answer: t(`faq.items.${question}.a`),
          }))}
        />
      </section>

      <aside className="st-precio__aviso" data-flip="aviso">
        <div>
          <p className="voz-mono">{t('noteTitle')}</p>
          <p className="st-precio__nota">{t('note')}</p>
        </div>
        <Link href="/colecciones" className="st-boton st-boton--tinta">
          {t('cta')}
        </Link>
      </aside>

      <svg
        className="st-precio__borde"
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 40V22c38-9 71 6 112 2 52-5 78-17 131-13 47 4 80 15 128 11 58-5 91-20 150-17 49 3 77 16 126 15 61-1 95-18 156-15 46 2 79 13 125 12 55-1 88-14 143-11 44 2 82 11 129 8v26z" />
      </svg>
    </div>
  );
}

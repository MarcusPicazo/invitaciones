import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { demoHref } from '@/collections/_contract/demo';
import { collectionSlugs, listCollections } from '@/collections/_contract/registry';
import { CollectionCard } from '@/components/site/CollectionCard';
import { Hero } from '@/components/site/home/Hero';
import { Overture } from '@/components/site/home/Overture';
import { overtureScript } from '@/components/site/home/overture-script';
import { PiecePreview } from '@/components/site/PiecePreview';
import { PriceCard } from '@/components/site/PriceCard';
import { buttonClass, richEm, SectionHeading } from '@/components/site/SectionHeading';
import { Wordmark } from '@/components/site/Wordmark';
import { brand } from '@/config/brand';
import { Link } from '@/i18n/navigation';
import { defaultLocale, toLocale } from '@/i18n/locales';
import { localizedPaths } from '@/lib/seo/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const locale = toLocale(await getLocale());
  const paths = localizedPaths('/');
  return {
    alternates: {
      canonical: paths[locale],
      languages: { ...paths, 'x-default': paths[defaultLocale] },
    },
  };
}

const STRIP = ['weddings', 'quince', 'sweet16', 'bilingual', 'personal', 'noApp'] as const;
const STEPS = ['choose', 'fill', 'share'] as const;
const PIECES = ['invitation', 'site', 'album'] as const;
const CULTURE = ['roles', 'bilingual', 'privacy'] as const;

export default async function HomePage() {
  const locale = toLocale(await getLocale());
  const t = await getTranslations('Home');
  const tCollections = await getTranslations('Collections');
  const tPieces = await getTranslations('Pieces');
  const collections = listCollections();
  const featured = collections[0];
  const featuredSlug = collectionSlugs[0];

  return (
    <>
      {/*
        Hero y obertura (solo la primera visita de la sesión). El script va primero:
        decide antes de pintar nada si esta visita tiene obertura. El hero va antes
        que la obertura para que el titular esté en el primer pintado.
      */}
      <div id="portada" className="st-portada" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: overtureScript }} />
        <Hero locale={locale} />
        <Overture
          brand={<Wordmark size="md" filled />}
          tagline={brand.tagline[locale]}
          labels={{
            title: t('overture.title'),
            withSound: t('overture.withSound'),
            withoutSound: t('overture.withoutSound'),
            hint: t('overture.hint'),
          }}
        />
      </div>

      {/* Franja de atributos */}
      <section className="border-line border-y">
        <ul className="wrap label-caps text-paper-2 flex flex-wrap items-center gap-x-8 gap-y-2 py-5">
          {STRIP.map((item) => (
            <li key={item} className="flex items-center gap-8">
              {t(`strip.${item}`)}
            </li>
          ))}
        </ul>
      </section>

      {/* Cómo funciona */}
      <section className="wrap flex flex-col gap-14 py-20 lg:py-28">
        <SectionHeading kicker={t('how.kicker')} title={t.rich('how.title', richEm)} />
        <ol className="grid gap-10 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step} className="border-line flex flex-col gap-3 border-t pt-6">
              <span
                className="font-display text-gold text-5xl leading-none italic"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <h3 className="font-display text-2xl leading-tight">
                {t(`how.steps.${step}.title`)}
              </h3>
              <p className="text-muted">{t(`how.steps.${step}.text`)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Colecciones */}
      <section className="bg-ink-2">
        <div className="wrap flex flex-col gap-12 py-20 lg:py-28">
          <SectionHeading
            kicker={t('collections.kicker')}
            title={t.rich('collections.title', richEm)}
            lede={t('collections.lede')}
          />
          <ul className="grid gap-6 md:grid-cols-2">
            {collections.map((manifest) => (
              <li key={manifest.slug}>
                <CollectionCard manifest={manifest} locale={locale} />
              </li>
            ))}
          </ul>
          <Link href="/colecciones" className={`${buttonClass.secondary} self-start`}>
            {t('collections.all')}
          </Link>
        </div>
      </section>

      {/* Demo en vivo */}
      {featured && featuredSlug ? (
        <section className="wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
          <SectionHeading
            kicker={t('demo.kicker')}
            title={t.rich('demo.title', richEm)}
            lede={t('demo.lede', { collection: featured.name[locale] })}
          />
          <PiecePreview
            tabsLabel={tCollections('pieceTabs')}
            playLabel={tCollections('play')}
            openLabel={tCollections('openFullScreen')}
            items={[
              {
                id: 'invitation',
                label: tPieces('invitation'),
                src: demoHref(locale, featuredSlug, 'invitation'),
                frameTitle: tCollections('frameTitle', {
                  piece: tPieces('invitation'),
                  collection: featured.name[locale],
                }),
                poster: featured.thumbnails[locale].invitation
                  ? {
                      ...featured.thumbnails[locale].invitation,
                      alt: tCollections('thumbnailAlt', {
                        piece: tPieces('invitation'),
                        collection: featured.name[locale],
                      }),
                    }
                  : undefined,
              },
            ]}
          />
        </section>
      ) : null}

      {/* Las piezas */}
      <section className="border-line border-t">
        <div className="wrap flex flex-col gap-14 py-20 lg:py-28">
          <SectionHeading kicker={t('pieces.kicker')} title={t.rich('pieces.title', richEm)} />
          <ul className="grid gap-10 md:grid-cols-3">
            {PIECES.map((piece, index) => (
              <li key={piece} className="flex flex-col gap-3">
                <span className="label-caps text-gold" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-3xl leading-none tracking-tight italic">
                  {t(`pieces.${piece}.title`)}
                </h3>
                <p className="text-muted">{t(`pieces.${piece}.text`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cultura */}
      <section className="bg-paper text-ink">
        <div className="wrap flex flex-col gap-14 py-20 lg:py-28">
          <header className="flex max-w-4xl flex-col gap-5">
            <p className="label-caps text-ink/70">{t('culture.kicker')}</p>
            <h2 className="font-display text-[clamp(2.1rem,5.5vw,4rem)] leading-[0.95] tracking-[-0.03em] text-balance">
              {t.rich('culture.title', { em: (chunks) => <em className="italic">{chunks}</em> })}
            </h2>
          </header>
          <ul className="grid gap-10 md:grid-cols-3">
            {CULTURE.map((item) => (
              <li key={item} className="border-ink/20 flex flex-col gap-3 border-t pt-6">
                <h3 className="font-display text-2xl leading-tight">
                  {t(`culture.items.${item}.title`)}
                </h3>
                <p className="text-ink/75">{t(`culture.items.${item}.text`)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Precios */}
      <section className="wrap flex flex-col gap-12 py-20 lg:py-28">
        <SectionHeading
          kicker={t('pricing.kicker')}
          title={t.rich('pricing.title', richEm)}
          lede={t('pricing.lede')}
        />
        <PriceCard locale={locale} />
        <Link href="/precios" className={`${buttonClass.secondary} self-start`}>
          {t('pricing.details')}
        </Link>
      </section>

      {/* Cierre */}
      <section className="border-line border-t">
        <div className="wrap flex flex-col items-start gap-8 py-20 lg:py-28">
          <h2 className="font-display max-w-[16ch] text-[clamp(2.4rem,7vw,5.5rem)] leading-[0.92] tracking-[-0.035em] text-balance">
            {t.rich('closing.title', richEm)}
          </h2>
          <p className="text-paper-2 text-lg">{t('closing.text')}</p>
          <Link href="/colecciones" className={buttonClass.primary}>
            {t('ctaCollections')}
          </Link>
        </div>
      </section>
    </>
  );
}

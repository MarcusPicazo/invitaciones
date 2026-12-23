import type { Metadata } from 'next';
import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';

import { demoHref } from '@/collections/_contract/demo';
import { collectionSlugs, listCollections } from '@/collections/_contract/registry';
import { CollectionCard } from '@/components/site/CollectionCard';
import { PhoneFrame } from '@/components/site/PhoneFrame';
import { PiecePreview } from '@/components/site/PiecePreview';
import { PriceCard } from '@/components/site/PriceCard';
import { buttonClass, richEm, SectionHeading } from '@/components/site/SectionHeading';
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
      {/* Portada */}
      <section className="wrap grid items-center gap-14 pt-10 pb-20 lg:grid-cols-[1.15fr_0.85fr] lg:pt-16 lg:pb-28">
        <div className="flex flex-col gap-8">
          <p className="label-caps text-gold">{t('kicker')}</p>
          <h1 className="font-display max-w-[13ch] text-[clamp(2.9rem,9.5vw,7.25rem)] leading-[0.92] tracking-[-0.035em] text-balance">
            {t.rich('title', richEm)}
          </h1>
          <p className="text-paper-2 max-w-xl text-[clamp(1.1rem,2.2vw,1.35rem)] leading-snug">
            {t('lede')}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/colecciones" className={buttonClass.primary}>
              {t('ctaCollections')}
            </Link>
            <Link href="/precios" className={buttonClass.secondary}>
              {t('ctaPricing')}
            </Link>
          </div>
        </div>

        <div className="relative mx-auto flex w-full max-w-[460px] justify-center">
          {collections.slice(0, 2).map((manifest, index) => {
            const thumbnail = manifest.thumbnails[locale].invitation;
            return (
              <PhoneFrame
                key={manifest.slug}
                className={
                  index === 0
                    ? 'z-10 max-w-[240px] -rotate-3'
                    : 'mt-14 -ml-12 max-w-[240px] rotate-6 opacity-90'
                }
              >
                {thumbnail ? (
                  <Image
                    src={thumbnail.src}
                    width={thumbnail.width}
                    height={thumbnail.height}
                    alt={t('heroAlt', { collection: manifest.name[locale] })}
                    sizes="240px"
                    loading="eager"
                    fetchPriority={index === 0 ? 'high' : 'auto'}
                    placeholder={thumbnail.blurDataURL ? 'blur' : 'empty'}
                    blurDataURL={thumbnail.blurDataURL}
                    className="size-full object-cover object-top"
                  />
                ) : null}
              </PhoneFrame>
            );
          })}
        </div>
      </section>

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

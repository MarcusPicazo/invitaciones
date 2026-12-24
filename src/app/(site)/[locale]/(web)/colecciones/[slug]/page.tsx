import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { DEMO_PIECES, demoHref } from '@/collections/_contract/demo';
import { collectionSlugs, getCollection, isCollectionSlug } from '@/collections/_contract/registry';
import type { EventType } from '@/collections/_contract/schema';
import { PiecePreview } from '@/components/site/PiecePreview';
import { LiveAccent } from '@/components/site/LiveAccent';
import { PillMode } from '@/components/site/PillMode';
import { collectionLiveAccent } from '@/lib/site/collection-accent';
import { Link } from '@/i18n/navigation';
import { isLocale } from '@/i18n/locales';
import { pageMetadata } from '@/lib/seo/metadata';

type Props = PageProps<'/[locale]/colecciones/[slug]'>;

export function generateStaticParams() {
  return collectionSlugs.map((slug) => ({ slug }));
}

async function resolve(params: Props['params']) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isCollectionSlug(slug)) return null;
  return { locale, slug, manifest: getCollection(slug).manifest };
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  return pageMetadata({
    parent,
    locale: found.locale,
    href: { pathname: '/colecciones/[slug]', params: { slug: found.slug } },
    title: found.manifest.name[found.locale],
    description: found.manifest.description[found.locale],
  });
}

export default function CollectionPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Collection params={params} />
    </Suspense>
  );
}

async function Collection({ params }: Pick<Props, 'params'>) {
  const found = await resolve(params);
  if (!found) notFound();
  const { locale, slug, manifest } = found;

  const t = await getTranslations('Collections');
  const tPieces = await getTranslations('Pieces');
  const tTypes = await getTranslations('EventTypes');
  const name = manifest.name[locale];

  // Las piezas de la demo. Con `eventType`, las del otro tipo de evento que la
  // colección admite: no tienen miniatura, se abren al elegirlas.
  const demoItems = (eventType?: EventType) =>
    DEMO_PIECES.filter((piece) => manifest.pieces.includes(piece)).map((piece) => {
      const thumbnail = eventType ? undefined : manifest.thumbnails[locale][piece];
      const shownName = eventType ? `${name} (${tTypes(eventType)})` : name;
      return {
        id: piece,
        label: tPieces(piece),
        src: demoHref(locale, slug, piece, eventType),
        frameTitle: t('frameTitle', { piece: tPieces(piece), collection: shownName }),
        poster: thumbnail
          ? { ...thumbnail, alt: t('thumbnailAlt', { piece: tPieces(piece), collection: name }) }
          : undefined,
      };
    });
  const items = demoItems();
  const variants = manifest.eventTypes.map((type, index) => ({
    id: type,
    label: tTypes(type),
    items: index === 0 ? items : demoItems(type),
  }));

  return (
    <section className="wrap grid gap-14 py-16 md:py-24 lg:grid-cols-[1fr_minmax(0,420px)] lg:items-start">
      {/* El sitio toma el color de la colección y la píldora ofrece personalizarla. */}
      <LiveAccent accent={collectionLiveAccent(manifest)} />
      <PillMode
        mode="personalize"
        href={{ pathname: '/estudio/[collection]', params: { collection: slug } }}
      />
      <div className="flex flex-col gap-8">
        <Link href="/colecciones" className="label-caps text-muted hover:text-gold-2 self-start">
          ← {t('back')}
        </Link>
        <p className="label-caps text-gold">
          {t('for')} {manifest.eventTypes.map((type) => tTypes(type)).join(' · ')}
        </p>
        <h1 className="font-display text-[clamp(3rem,9vw,7rem)] leading-[0.9] tracking-[-0.035em] italic">
          {name}
        </h1>
        <p className="text-paper-2 max-w-xl text-xl leading-snug">{manifest.tagline[locale]}</p>
        <p className="text-muted max-w-xl">{manifest.description[locale]}</p>

        <dl className="border-line grid gap-6 border-t pt-8 sm:grid-cols-3">
          <div className="flex flex-col gap-2">
            <dt className="label-caps text-muted">{t('includes')}</dt>
            <dd>{items.map((item) => item.label).join(', ')}</dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className="label-caps text-muted">{t('palettes')}</dt>
            <dd className="flex flex-col gap-2">
              {manifest.palettes.map((palette) => (
                <span key={palette.id} className="flex items-center gap-2">
                  <span className="flex" aria-hidden="true">
                    {palette.swatches.map((color) => (
                      <span
                        key={color}
                        className="border-line -ml-1 size-5 rounded-full border first:ml-0"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                  {palette.name[locale]}
                </span>
              ))}
            </dd>
          </div>
          <div className="flex flex-col gap-2">
            <dt className="label-caps text-muted">{t('fonts')}</dt>
            <dd>{manifest.fonts.map((font) => font.family).join(', ')}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="label-caps text-gold text-center">{t('demoTitle')}</h2>
        <p className="text-muted text-center text-sm">{t('demoHint')}</p>
        <PiecePreview
          items={items}
          variants={variants}
          variantsLabel={t('eventTabs')}
          tabsLabel={t('pieceTabs')}
          playLabel={t('play')}
          openLabel={t('openFullScreen')}
        />
      </div>
    </section>
  );
}

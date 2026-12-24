import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import type { CSSProperties } from 'react';

import { DEMO_PIECES, demoHref } from '@/collections/_contract/demo';
import { getFontPair } from '@/collections/_contract/fontPairs';
import { collectionSlugs, getCollection, isCollectionSlug } from '@/collections/_contract/registry';
import type { EventType } from '@/collections/_contract/schema';
import {
  CollectionStage,
  type StageChapter,
  type StageSlot,
  type StageVariant,
} from '@/components/site/catalog/CollectionStage';
import { NoScriptStyle } from '@/components/site/catalog/NoScriptStyle';
import { PillMode } from '@/components/site/PillMode';
import { Link } from '@/i18n/navigation';
import { isLocale } from '@/i18n/locales';
import { pageMetadata } from '@/lib/seo/metadata';
import { sitePalettes } from '@/lib/site/catalog';
import {
  CHAPTER_IDS,
  COLLECTION_TARGETS,
  ROMAN,
  type ChapterTarget,
} from '@/lib/site/collection-chapters';
import { estimateEm } from '@/lib/site/fit-text';

type Props = PageProps<'/[locale]/colecciones/[slug]'>;

/**
 * Las 12 colecciones se generan al compilar (`generateStaticParams`), con todo
 * su contenido en el HTML: se lee sin JavaScript y el teléfono del catálogo
 * encuentra a su pareja en el mismo pintado (transición de vista). Por eso la
 * página no se parte con `<Suspense>`: una dirección desconocida espera y da 404.
 */
export const instant = false;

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

/**
 * Página de una colección: su nombre en grande, el teléfono con la demo en vivo
 * y sus capítulos (sección 5 de `docs/ETAPA-2-5-SITIO.md`). Aquí se resuelve
 * todo lo que sale del manifiesto y de `messages`; lo interactivo vive en
 * `CollectionStage`.
 */
export default async function CollectionPage({ params }: Props) {
  const found = await resolve(params);
  if (!found) notFound();
  const { locale, slug, manifest } = found;

  const t = await getTranslations('CollectionPage');
  const tCatalog = await getTranslations('Collections');
  const tOwn = await getTranslations('CollectionChapters');
  const tPieces = await getTranslations('Pieces');
  const tTypes = await getTranslations('EventTypes');
  const name = manifest.name[locale];
  const pieceIds = DEMO_PIECES.filter((piece) => manifest.pieces.includes(piece));

  // Las piezas de la demo por tipo de evento. Las del tipo principal traen
  // miniatura; las de los demás se abren sin póster.
  const variant = (type: EventType, main: boolean): StageVariant => ({
    id: type,
    label: tTypes(type),
    pieces: Object.fromEntries(
      pieceIds.map((piece) => {
        const thumbnail = main ? manifest.thumbnails[locale][piece] : undefined;
        const shownName = main ? name : `${name} (${tTypes(type)})`;
        return [
          piece,
          {
            src: demoHref(locale, slug, piece, main ? undefined : type),
            frameTitle: tCatalog('frameTitle', { piece: tPieces(piece), collection: shownName }),
            poster: thumbnail
              ? {
                  ...thumbnail,
                  alt: tCatalog('thumbnailAlt', { piece: tPieces(piece), collection: name }),
                }
              : undefined,
          },
        ];
      }),
    ),
  });

  const palettes = sitePalettes(manifest, locale);
  const kindKey = {
    image: 'image',
    video: 'video',
    'image|video': 'imageOrVideo',
    audio: 'audio',
  } as const;
  const slots = manifest.mediaSlots.flatMap<StageSlot>((slot) => {
    if (slot.kind === 'none' || slot.requirement === 'none') return [];
    return [
      {
        id: slot.id,
        label: slot.label[locale],
        detail: [
          t(`chapters.media.kinds.${kindKey[slot.kind]}`),
          slot.max && slot.max > 1 ? t('chapters.media.upTo', { max: slot.max }) : null,
          tPieces(slot.piece),
        ]
          .filter(Boolean)
          .join(' · '),
        required: slot.requirement === 'required',
        tag: t(`chapters.media.${slot.requirement}`),
      },
    ];
  });

  // Qué muestra el teléfono en cada capítulo.
  const firstSlot = manifest.mediaSlots.find((slot) => slot.requirement !== 'none');
  const targets: Record<(typeof CHAPTER_IDS)[number], ChapterTarget> = {
    opening: { piece: 'invitation' },
    signature: COLLECTION_TARGETS[slug].signature,
    wow: COLLECTION_TARGETS[slug].wow,
    includes: { piece: 'site' },
    media: firstSlot
      ? firstSlot.piece === 'site'
        ? { piece: 'site', section: firstSlot.section }
        : { piece: firstSlot.piece === 'album' ? 'album' : 'invitation' }
      : { piece: 'site' },
    palettes: { piece: 'invitation' },
  };
  const counts = { includes: pieceIds.length, palettes: palettes.length };
  const chapters = CHAPTER_IDS.map<StageChapter>((id, index) => ({
    id,
    numeral: ROMAN[index] ?? '',
    label: t(`chapters.${id}.label`),
    title:
      id === 'includes' || id === 'palettes'
        ? t(`chapters.${id}.title`, { count: counts[id] })
        : t(`chapters.${id}.title`),
    text:
      id === 'opening' || id === 'signature' || id === 'wow'
        ? tOwn(`${slug}.${id}`)
        : id === 'media' && slots.length === 0
          ? ''
          : t(`chapters.${id}.text`),
    ...targets[id],
  }));
  const total = chapters.length + 1;

  return (
    <article
      className="st-col"
      style={
        {
          '--col-bg': palettes[0]?.bg,
          '--ancho': Number((estimateEm(name, { italic: true }) * 1.08).toFixed(3)),
        } as CSSProperties
      }
    >
      {/* La píldora ofrece personalizar esta colección. */}
      <PillMode
        mode="personalize"
        href={{ pathname: '/estudio/[collection]', params: { collection: slug } }}
      />
      <NoScriptStyle />
      <div className="st-col__cabeza">
        <Link href="/colecciones" className="voz-mono st-col__volver">
          <span aria-hidden="true">←</span>
          {t('back')}
        </Link>
        <p className="voz-mono st-col__para">
          <span>
            {t('forLine', { types: manifest.eventTypes.map((type) => tTypes(type)).join(' · ') })}
          </span>
          <span>{t('pieceCount', { count: pieceIds.length })}</span>
        </p>
        <h1 className="st-col__nombre">
          <span className="st-col__sube">{name}</span>
        </h1>
        <p className="st-col__linea">{manifest.tagline[locale]}</p>
        <p className="st-col__descripcion">{manifest.description[locale]}</p>
        <div className="st-col__acciones">
          <Link
            href={{ pathname: '/estudio/[collection]', params: { collection: slug } }}
            className="st-boton st-boton--vivo"
          >
            {t('personalize')}
          </Link>
        </div>
      </div>

      <CollectionStage
        slug={slug}
        variants={manifest.eventTypes.map((type, index) => variant(type, index === 0))}
        pieces={pieceIds.map((piece) => ({
          id: piece,
          label: tPieces(piece),
          text: t(`chapters.includes.pieces.${piece}`),
        }))}
        palettes={palettes}
        fonts={manifest.fontPairs.map((id) => {
          const pair = getFontPair(id);
          return { id, label: pair?.display ?? id, hint: pair?.character[locale] ?? '' };
        })}
        intros={manifest.intros.map((intro) => ({ id: intro.id, label: intro.name[locale] }))}
        defaults={{
          palette: manifest.defaultPalette,
          font: manifest.defaultFontPair,
          intro: manifest.defaultIntro,
        }}
        chapters={chapters}
        slots={slots}
        noMedia={t('chapters.media.none')}
        customNote={manifest.customAccent ? t('chapters.palettes.custom') : undefined}
        last={{
          numeral: ROMAN[chapters.length] ?? '',
          label: t('chapters.last.label'),
          title: t('chapters.last.title'),
          text: t('chapters.last.text'),
        }}
        labels={{
          chapters: t('chaptersLabel', { collection: name }),
          eventGroup: tCatalog('eventTabs'),
          paletteGroup: t('paletteGroup'),
          fontGroup: t('fontGroup'),
          introGroup: t('introGroup'),
          pieceGroup: t('pieceGroup'),
          nowShowing: t('nowShowing'),
          openDemo: t('openDemo'),
          playHere: t('playHere'),
          personalize: t('personalize'),
          tapHint: t('tapHint'),
          stories: {
            next: t('stories.next'),
            previous: t('stories.previous'),
            pause: t('stories.pause'),
            play: t('stories.play'),
          },
          progress: Array.from({ length: total }, (_, index) =>
            t('stories.progress', { current: index + 1, total }),
          ),
        }}
      />
    </article>
  );
}

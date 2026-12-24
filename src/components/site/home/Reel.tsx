import { getTranslations } from 'next-intl/server';

import { demoHref } from '@/collections/_contract/demo';
import { collectionSlugs, getCollection } from '@/collections/_contract/registry';
import type { EventType } from '@/collections/_contract/schema';
import type { Locale } from '@/i18n/locales';
import { collectionLiveAccent } from '@/lib/site/collection-accent';
import { particlesForEvent } from '@/lib/site/last-focus';

import { ChapterHead, chapterEm } from './ChapterHead';
import { ReelTrack, type ReelItem } from './ReelTrack';

/**
 * Capítulo 2 · el reel: todas las colecciones como teléfonos vivos en una banda
 * horizontal (OddCommon, Foam Talent, Synthetic Theatre), ordenadas por tipo de
 * fiesta con un numeral romano por grupo.
 *
 * Servidor: arma los datos y los textos. La banda es `ReelTrack` (cliente).
 */
const GROUPS = ['weddings', 'quince', 'graduation'] as const;
type Group = (typeof GROUPS)[number];
const NUMERALS: Record<Group, string> = { weddings: 'I', quince: 'II', graduation: 'III' };

function groupOf(eventType: EventType | undefined): Group {
  if (eventType === 'wedding') return 'weddings';
  if (eventType === 'graduation') return 'graduation';
  return 'quince';
}

export async function Reel({ locale }: { locale: Locale }) {
  const t = await getTranslations('Home.reel');
  const tHome = await getTranslations('Home');
  const tNav = await getTranslations('Nav');
  const tCollections = await getTranslations('Collections');
  const tPieces = await getTranslations('Pieces');

  // Orden del catálogo dentro de cada grupo; los grupos, en el orden de arriba.
  const ordered = GROUPS.flatMap((group) =>
    collectionSlugs
      .map((slug) => ({ slug, manifest: getCollection(slug).manifest }))
      .filter(({ manifest }) => groupOf(manifest.eventTypes[0]) === group)
      .map((entry, index) => ({ ...entry, group, first: index === 0 })),
  );

  const items = ordered.map<ReelItem>(({ slug, manifest, group, first }) => {
    const name = manifest.name[locale];
    const thumbnail = manifest.thumbnails[locale].invitation;
    const href = demoHref(locale, slug, 'invitation');
    const accent = collectionLiveAccent(manifest);
    return {
      slug,
      name,
      tagline: manifest.tagline[locale],
      href,
      frameTitle: tHome('hero.frameTitle', { collection: name }),
      poster: thumbnail
        ? {
            ...thumbnail,
            alt: tCollections('thumbnailAlt', { piece: tPieces('invitation'), collection: name }),
          }
        : undefined,
      accent,
      particles: particlesForEvent(manifest.eventTypes[0]),
      openLabel: t('open', { collection: name }),
      personalizeLabel: t('personalizeName', { collection: name }),
      group: first ? { numeral: NUMERALS[group], label: t(`groups.${group}`) } : undefined,
    };
  });

  return (
    <section id="reel" className="st-reel" aria-labelledby="reel-titulo">
      <ChapterHead
        id="reel-titulo"
        count="02"
        kicker={t('kicker')}
        title={t.rich('title', chapterEm)}
        lede={t('lede', { count: items.length })}
      />
      <ReelTrack
        items={items}
        labels={{
          track: t('trackLabel'),
          previous: t('previous'),
          next: t('next'),
          hint: t('hint'),
          personalize: tNav('personalize'),
        }}
      />
    </section>
  );
}

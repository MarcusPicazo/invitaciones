import { getTranslations } from 'next-intl/server';

import { demoHref } from '@/collections/_contract/demo';
import { getFontPair } from '@/collections/_contract/fontPairs';
import { getLibraryPalette } from '@/collections/_contract/palettes';
import { getCollection, type CollectionSlug } from '@/collections/_contract/registry';
import type { Locale } from '@/i18n/locales';
import { collectionLiveAccent } from '@/lib/site/collection-accent';

import { ChapterHead, chapterEm } from './ChapterHead';
import { HowPick, type HowPickFont, type HowPickPalette } from './HowPick';
import { HowSend } from './HowSend';
import { HowWrite } from './HowWrite';

/**
 * Capítulo 3 · "Cómo funciona": tres escenas fijadas, cada una con su secuencia
 * por scroll (Apple iPhone/iMac, Ribbit). Servidor: prepara textos y datos; las
 * escenas son islas de cliente.
 */

/** Colección que se personaliza en la escena 2: ofrece varias paletas y tres tipografías. */
const PICK: CollectionSlug = 'velo';
const PICK_PALETTES = 4;
/** La demo que abre "Try it as a guest", con un invitado de muestra por idioma. */
const GUEST: CollectionSlug = 'contraluz';
const GUEST_ID: Record<Locale, string> = { en: 'the-millers', es: 'familia-rodriguez' };
/** Fecha de muestra del formulario (se escribe con `Intl` según el idioma). */
const SAMPLE_DATE = new Date(Date.UTC(2027, 9, 16));

const GUESTS = [
  { id: 'a', seats: 2 },
  { id: 'b', seats: 4 },
  { id: 'c', seats: 1 },
  { id: 'd', seats: 2 },
  { id: 'e', seats: 1 },
  { id: 'f', seats: 3 },
] as const;

export async function HowItWorks({ locale }: { locale: Locale }) {
  const t = await getTranslations('Home.how');
  const tHome = await getTranslations('Home');
  const tCollections = await getTranslations('Collections');
  const tPieces = await getTranslations('Pieces');

  const pick = getCollection(PICK).manifest;
  const pickName = pick.name[locale];
  const pickThumbnail = pick.thumbnails[locale].invitation;
  const palettes = pick.libraryPalettes.slice(0, PICK_PALETTES).flatMap<HowPickPalette>((id) => {
    const palette = getLibraryPalette(id);
    if (!palette) return [];
    return {
      id,
      name: palette.name[locale],
      base: pick.tone === 'light' ? palette.base : palette.ink,
      ink: pick.tone === 'light' ? palette.ink : palette.base,
      color: palette.accent,
      accent: collectionLiveAccent(pick, id),
    };
  });
  const fonts = pick.fontPairs.flatMap<HowPickFont>((id) => {
    const pair = getFontPair(id);
    return pair ? { id, name: pair.display } : [];
  });

  const guest = getCollection(GUEST).manifest;
  const guestThumbnail = guest.thumbnails[locale].invitation;

  const date = new Intl.DateTimeFormat(locale === 'es' ? 'es-MX' : 'en-US', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(SAMPLE_DATE);

  return (
    <section id="como" className="st-como-grupo" aria-labelledby="como-titulo">
      <h2 id="como-titulo" className="sr-only">
        {t('kicker')}
      </h2>

      <HowWrite
        headId="como-escribe"
        head={
          <ChapterHead
            id="como-escribe"
            level="h3"
            count="03"
            kicker={t('counter', { step: 1, kicker: t('kicker') })}
            title={t.rich('write.title', chapterEm)}
            lede={t('write.text')}
          />
        }
        fields={[
          { id: 'names', label: t('write.fields.names'), value: t('write.sample.names') },
          { id: 'date', label: t('write.fields.date'), value: date },
          { id: 'venue', label: t('write.fields.venue'), value: t('write.sample.venue') },
        ]}
        labels={{
          summary: t('write.summary'),
          form: t('write.form'),
          invited: t('write.invited'),
          saved: t('write.saved'),
        }}
      />

      <HowPick
        headId="como-elige"
        head={
          <ChapterHead
            id="como-elige"
            level="h3"
            count="03"
            kicker={t('counter', { step: 2, kicker: t('kicker') })}
            title={t.rich('pick.title', chapterEm)}
            lede={t('pick.text')}
          />
        }
        palettes={palettes}
        fonts={fonts}
        phone={{
          src: demoHref(locale, PICK, 'invitation'),
          title: tHome('hero.frameTitle', { collection: pickName }),
          poster: pickThumbnail
            ? {
                ...pickThumbnail,
                alt: tCollections('thumbnailAlt', {
                  piece: tPieces('invitation'),
                  collection: pickName,
                }),
              }
            : undefined,
        }}
        labels={{ palettes: t('pick.palettes'), fonts: t('pick.fonts'), collection: pickName }}
      />

      <HowSend
        headId="como-envia"
        head={
          <ChapterHead
            id="como-envia"
            level="h3"
            count="03"
            kicker={t('counter', { step: 3, kicker: t('kicker') })}
            title={t.rich('send.title', chapterEm)}
            lede={t('send.text')}
          />
        }
        guests={GUESTS.map((entry) => ({
          name: t(`send.guests.${entry.id}`),
          seats: t('send.seats', { count: entry.seats }),
        }))}
        poster={guestThumbnail ? { ...guestThumbnail, alt: '' } : undefined}
        cta={{
          href: `${demoHref(locale, GUEST, 'invitation')}#${GUEST_ID[locale]}`,
          label: t('send.cta'),
        }}
        labels={{ list: t('send.list'), dear: t('send.dear'), sent: t('send.sent') }}
      />
    </section>
  );
}

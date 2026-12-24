import { getTranslations } from 'next-intl/server';
import type { CSSProperties, ReactNode } from 'react';

import { demoHref } from '@/collections/_contract/demo';
import { getCollection, type CollectionSlug } from '@/collections/_contract/registry';
import { localeNames, locales, type Locale } from '@/i18n/locales';

import { Bilingual, type BilingualSide } from './Bilingual';
import { ChapterHead, chapterEm } from './ChapterHead';
import { Reveal } from './Reveal';

/**
 * Capítulo 5 · "Hecho para nuestras fiestas" (sobre papel): tres tarjetas finas
 * con una ilustración de línea que se dibuja al entrar, y el bloque de inglés y
 * español con un teléfono que alterna idioma con un toque.
 */
const CARDS = ['wedding', 'quince', 'sweet16'] as const;
/** La invitación que se ve en los dos idiomas. */
const BILINGUAL: CollectionSlug = 'quince-vueltas';

/** Cada trazo lleva `pathLength="1"`: el CSS lo dibuja de 1 a 0. */
function Stroke({ d, i }: { d: string; i: number }) {
  return <path d={d} pathLength={1} style={{ '--i': i } as CSSProperties} />;
}

const ART: Record<(typeof CARDS)[number], ReactNode> = {
  // Dos anillos enlazados y un destello.
  wedding: (
    <>
      <Stroke i={0} d="M22 72a24 24 0 1 0 48 0a24 24 0 1 0-48 0" />
      <Stroke i={1} d="M50 72a24 24 0 1 0 48 0a24 24 0 1 0-48 0" />
      <Stroke i={2} d="M46 48l-7-9 7-8 7 8z" />
      <Stroke i={3} d="M96 20v14M89 27h14M20 30v8M16 34h8" />
    </>
  ),
  // Una corona de quinceañera.
  quince: (
    <>
      <Stroke i={0} d="M18 88Q60 74 102 88" />
      <Stroke i={1} d="M20 86L34 52 47 76 60 36 73 76 86 52 100 86" />
      <Stroke
        i={2}
        d="M56 30a4 4 0 1 0 8 0a4 4 0 1 0-8 0M31 47a3 3 0 1 0 6 0a3 3 0 1 0-6 0M83 47a3 3 0 1 0 6 0a3 3 0 1 0-6 0"
      />
      <Stroke i={3} d="M18 96Q60 82 102 96" />
    </>
  ),
  // Una bola de espejos.
  sweet16: (
    <>
      <Stroke i={0} d="M60 10v24" />
      <Stroke i={1} d="M30 66a30 30 0 1 0 60 0a30 30 0 1 0-60 0" />
      <Stroke i={2} d="M30 66a30 10 0 1 0 60 0a30 10 0 1 0-60 0M34 52h52M34 80h52" />
      <Stroke i={3} d="M48 66a12 30 0 1 0 24 0a12 30 0 1 0-24 0" />
      <Stroke i={4} d="M100 26v12M94 32h12M16 44v8M12 48h8" />
    </>
  ),
};

export async function Fiestas({ locale }: { locale: Locale }) {
  const t = await getTranslations('Home.culture');
  const tHome = await getTranslations('Home');
  const tCollections = await getTranslations('Collections');
  const tPieces = await getTranslations('Pieces');
  const { manifest } = getCollection(BILINGUAL);

  // El idioma de la página va primero; el otro es el que descubre el toque.
  const order = [locale, ...locales.filter((code) => code !== locale)] as const;
  const sides = order.slice(0, 2).map<BilingualSide>((code) => {
    const thumbnail = manifest.thumbnails[code].invitation;
    const collection = manifest.name[code];
    return {
      locale: code,
      code: code.toUpperCase(),
      src: demoHref(code, BILINGUAL, 'invitation'),
      title: tHome('hero.frameTitle', { collection }),
      poster: thumbnail
        ? {
            ...thumbnail,
            alt: tCollections('thumbnailAlt', { piece: tPieces('invitation'), collection }),
          }
        : undefined,
      switchLabel: t('bilingual.switchTo', { language: localeNames[code] }),
      status: t('bilingual.status', { language: localeNames[code] }),
    };
  }) as [BilingualSide, BilingualSide];

  return (
    <section id="fiestas" className="st-fiestas" aria-labelledby="fiestas-titulo">
      <ChapterHead
        id="fiestas-titulo"
        count="05"
        kicker={t('kicker')}
        title={t.rich('title', chapterEm)}
      />

      <Reveal as="ul" className="st-fiestas__cards" amount={0.25}>
        {CARDS.map((card, index) => (
          <li key={card} className="st-fiestas__card" style={{ '--n': index } as CSSProperties}>
            <svg className="st-fiestas__arte" viewBox="0 0 120 120" aria-hidden="true">
              {ART[card]}
            </svg>
            <h3 className="st-fiestas__nombre voz-serif">{t(`cards.${card}.title`)}</h3>
            <p className="st-fiestas__texto">{t(`cards.${card}.text`)}</p>
          </li>
        ))}
      </Reveal>

      <div className="st-bilingue">
        <div className="st-bilingue__copy">
          <p className="voz-mono st-bilingue__kicker">{t('bilingual.kicker')}</p>
          <h3 className="st-bilingue__titulo voz-serif">{t.rich('bilingual.title', chapterEm)}</h3>
          <p className="st-bilingue__texto">{t('bilingual.text')}</p>
          <p className="st-bilingue__nota voz-mono">{t('privacy')}</p>
        </div>
        <Bilingual
          sides={sides}
          labels={{ group: t('bilingual.group'), tap: t('bilingual.tap') }}
        />
      </div>
    </section>
  );
}

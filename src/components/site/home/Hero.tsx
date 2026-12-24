import { getTranslations } from 'next-intl/server';
import type { CSSProperties } from 'react';

import { demoHref } from '@/collections/_contract/demo';
import { getCollection, type CollectionSlug } from '@/collections/_contract/registry';
import { Magnetic } from '@/collections/_runtime/motion-kit/Magnetic';
import type { Locale } from '@/i18n/locales';
import { Link } from '@/i18n/navigation';
import { collectionLiveAccent } from '@/lib/site/collection-accent';
import { headlineEm } from '@/lib/site/fit-text';

import { PillHero } from '../PillMode';

import { HeroPhone, type HeroPhoneItem } from './HeroPhone';

/**
 * Hero de la portada · "tipografía gigante y entrada coreografiada" (Jesko
 * Jets, Best Home Page 2026; Apple).
 *
 * Componente de servidor: el titular y el póster del teléfono van en el HTML.
 * El titular se revela por palabras, con el peso variable de Fraunces de fino a
 * negrita (Dropbox), solo con CSS: no espera a JavaScript ni a la pieza viva.
 */

/**
 * Colecciones que rotan en el teléfono del hero. Una por tipo de fiesta y con
 * acentos bien distintos, para que el re-teñido se note: coral (boda), fucsia
 * (XV), terracota sobre claro (boda), rosa neón (Sweet 16) y oro (graduación).
 */
export const HERO_COLLECTIONS: readonly CollectionSlug[] = [
  'contraluz',
  'quince-vueltas',
  'petalos',
  'neon-dulce',
  'promocion',
];

const BUTTON =
  'label-caps inline-flex min-h-13 items-center justify-center rounded-full px-7 transition-colors';

export async function Hero({ locale }: { locale: Locale }) {
  const t = await getTranslations('Home');

  const items = HERO_COLLECTIONS.map<HeroPhoneItem>((slug) => {
    const { manifest } = getCollection(slug);
    const name = manifest.name[locale];
    const thumbnail = manifest.thumbnails[locale].invitation;
    const href = demoHref(locale, slug, 'invitation');
    return {
      slug,
      name,
      href,
      src: href,
      frameTitle: t('hero.frameTitle', { collection: name }),
      poster: thumbnail ? { ...thumbnail, alt: t('heroAlt', { collection: name }) } : undefined,
      accent: collectionLiveAccent(manifest),
      openLabel: t('hero.openDemo', { collection: name }),
      pickLabel: t('hero.pick', { collection: name }),
    };
  });

  const word = t('hero.word');
  const flourish = t('hero.flourish');

  return (
    <PillHero>
      <section className="st-hero" aria-labelledby="hero-titulo">
        <div className="st-hero__copy">
          <p className="voz-mono text-marfil-2/80">{t('kicker')}</p>
          <h1
            id="hero-titulo"
            className="st-hero__title titular-gigante"
            style={{ '--ancho': headlineEm(word, flourish) } as CSSProperties}
          >
            {/*
              Un solo bloque de texto: así el titular (y no el póster) es lo más
              grande del primer pintado en celular, y el LCP no espera a la imagen.
            */}
            <span className="st-hero__rise">
              <span className="st-hero__word" style={{ '--i': 0 } as CSSProperties}>
                {word}
              </span>{' '}
              <br />
              <em
                className="st-hero__word st-hero__word--oro"
                style={{ '--i': 1 } as CSSProperties}
              >
                {flourish}
              </em>
            </span>
          </h1>
          <p className="st-hero__lede">{t('lede')}</p>
          <div className="st-hero__cta">
            <Magnetic strength={0.3} max={18}>
              <Link
                href="/colecciones"
                className={`${BUTTON} bg-oro text-tinta hover:bg-marfil`}
                data-hero-cta="primary"
              >
                {t('ctaCollections')}
              </Link>
            </Magnetic>
            <Link
              href="/precios"
              className={`${BUTTON} border-raya text-marfil hover:border-oro border`}
            >
              {t('ctaPricing')}
            </Link>
          </div>
        </div>
        <HeroPhone
          items={items}
          labels={{ nowShowing: t('hero.nowShowing'), pickGroup: t('hero.pickGroup') }}
        />
      </section>
    </PillHero>
  );
}

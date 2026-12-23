'use client';

import { useRef, type CSSProperties } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Bloom, Vignette } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  LanguageButton,
  MotionSwitch,
  Names,
  SectionHead,
  useKitMotion,
  usePetalosMotion,
} from './shared';

import './theme.css';
import './album.css';

/** Tarjetas del ramo de la portada. */
const BOUQUET = 5;
/** Páginas del álbum: cada número es la proporción (ancho / alto) de una foto. */
const PAGES = [
  { id: 'ceremony', frames: [0.8, 1.25, 1, 0.8, 1.25, 0.8] },
  { id: 'party', frames: [1.25, 0.8, 0.8, 1, 1.25] },
  { id: 'portraits', frames: [0.8, 1, 0.8, 1.25] },
] as const;

/**
 * Pieza 3: el álbum de Pétalos, como vista estática de muestra (el álbum real
 * llega más adelante). La portada es un ramo de fotos que se abre en abanico;
 * debajo, las fotos quedan "prensadas" en páginas, como flores en un libro,
 * cada una sujeta con una cinta y un poco inclinada. Todas las imágenes son
 * ilustraciones de la colección.
 */
export default function Album(props: PieceProps) {
  const { data, locale, links, onLocaleChange } = props;
  const t = getTranslator(locale);
  const motion = useKitMotion(motionFromProps(props));
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);

  usePetalosMotion(rootRef, motion.level, [locale]);

  // Número de la primera foto de cada página (las fotos se numeran de corrido).
  const firstPhoto = PAGES.map((_, pageIndex) =>
    PAGES.slice(0, pageIndex).reduce((total, page) => total + page.frames.length, 0),
  );

  return (
    <PieceRoot
      ref={rootRef}
      collection={manifest.slug}
      piece="album"
      context={props}
      defaultPalette={manifest.defaultPalette}
      defaultFontPair={manifest.defaultFontPair}
      defaultIntro={manifest.defaultIntro}
      className={fontClassName}
    >
      <MotionLevelProvider value={motion}>
        <div className="pt-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>
          <header className="pt-album-hero">
            <p className="pt-label">{t('album.kicker')}</p>
            <Names view={view} t={t} />
            <p className="pt-lede">{t('album.intro')}</p>
            <p className="pt-sample-note">{t('album.sampleNotice')}</p>
          </header>

          <section className="pt-bouquet" aria-label={t('album.bouquet')}>
            <div className="pt-bouquet-fan" data-pt-rise="">
              {Array.from({ length: BOUQUET }, (_, index) => (
                <div
                  key={index}
                  className="pt-bouquet-card"
                  style={{ '--n': index - (BOUQUET - 1) / 2 } as CSSProperties}
                  aria-hidden="true"
                >
                  <Vignette index={index} tone={index} />
                </div>
              ))}
              <Bloom small className="pt-bouquet-bloom" />
            </div>
          </section>

          {PAGES.map((page, pageIndex) => (
            <section
              key={page.id}
              className="pt-section pt-page"
              data-tone={pageIndex % 2 === 0 ? 'blush' : undefined}
            >
              <SectionHead title={t(`album.pages.${page.id}`)} />
              <p className="pt-label pt-page-count">
                {t.plural('album.count', page.frames.length)}
              </p>
              <ul className="pt-pressed">
                {page.frames.map((ratio, index) => {
                  const photo = (firstPhoto[pageIndex] ?? 0) + index + 1;
                  return (
                    <li
                      key={index}
                      style={{ '--r': ratio, '--tilt': ((photo * 7) % 5) - 2 } as CSSProperties}
                      data-pt-rise=""
                    >
                      <figure>
                        <div className="pt-pressed-photo">
                          <Vignette index={photo + pageIndex} tone={photo} />
                        </div>
                        <figcaption>
                          <span aria-hidden="true">
                            {view.number(photo, { minimumIntegerDigits: 2 })}
                          </span>
                          <span className="mk-sr">
                            {t('album.photo', { number: view.number(photo) })}
                          </span>
                        </figcaption>
                      </figure>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </main>

        {links.site ? (
          <nav className="pt-section pt-more" aria-label={t('album.kicker')}>
            <a className="pt-button" href={links.site}>
              {t('album.siteLink')}
            </a>
          </nav>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}

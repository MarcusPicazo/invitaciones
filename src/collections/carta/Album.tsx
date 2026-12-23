'use client';

import { useRef, type CSSProperties } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Flourish, Seal, Sketch, Stamp } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  PageHead,
  useCartaMotion,
} from './shared';

import './theme.css';
import './site.css';
import './album.css';

/** Páginas del álbum: cada número es la proporción (ancho / alto) de una foto pegada. */
const SPREADS = [
  { id: 'ceremony', photos: [1, 1.5, 0.8, 1, 1.5] },
  { id: 'party', photos: [1.5, 1, 0.8, 1, 1.5, 0.8] },
  { id: 'portraits', photos: [0.8, 1, 0.8, 1.5] },
] as const;

/** Inclinación de cada foto pegada, en grados. Fija: el álbum se ve siempre igual. */
const TILTS = [-2.4, 1.6, -1.1, 2.2, -1.8, 1.2];

/**
 * Pieza 3: el álbum de Carta, como vista estática de muestra (el álbum real
 * llega más adelante). Son las últimas hojas del mismo cuaderno: en cada una,
 * las fotos van pegadas con cinta en una tira que se recorre de lado, enteras,
 * sin recortes. Todas las imágenes son dibujos a tinta de la colección.
 */
export default function Album(props: PieceProps) {
  const { data, locale, links, onLocaleChange } = props;
  const t = getTranslator(locale);
  const motion = motionFromProps(props);
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const initials = initialsOf(view);

  useCartaMotion(rootRef, motion.level, [locale]);

  // Número de la primera foto de cada página (las fotos se numeran de corrido).
  const firstPhoto = SPREADS.map((_, spreadIndex) =>
    SPREADS.slice(0, spreadIndex).reduce((total, spread) => total + spread.photos.length, 0),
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
        <div className="ca-rings" aria-hidden="true" />
        <div className="ca-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main className="ca-notebook">
          <section
            className="ca-page ca-cover"
            data-ca-leaf=""
            style={{ zIndex: SPREADS.length + 1 }}
          >
            <div className="ca-sheet">
              <header className="ca-cover-label">
                <Stamp initials={initials} />
                <p className="ca-label ca-hero-tag">{t('album.kicker')}</p>
                <Names view={view} t={t} />
                <Flourish className="ca-hero-ink" />
                <p className="ca-cover-intro">{t('album.intro')}</p>
                <p className="ca-sample-note">{t('album.sampleNotice')}</p>
              </header>
              <span className="ca-sheet-shade" aria-hidden="true" />
              <span className="ca-sheet-cast" aria-hidden="true" />
            </div>
          </section>

          {SPREADS.map((spread, spreadIndex) => {
            const number = view.number(spreadIndex + 1, { minimumIntegerDigits: 2 });
            const title = t(`album.spreadTitles.${spread.id}`);
            return (
              <section
                key={spread.id}
                className="ca-page ca-spread"
                data-ca-leaf=""
                style={{ zIndex: SPREADS.length - spreadIndex }}
              >
                <div className="ca-sheet">
                  <div className="ca-sheet-body">
                    <PageHead label={t('album.spread', { number })} title={title} />
                    <p className="ca-label ca-spread-count">
                      {t.plural('album.count', spread.photos.length)}
                    </p>
                    <ul className="ca-strip" tabIndex={0} aria-label={title}>
                      {spread.photos.map((ratio, index) => {
                        const photo = (firstPhoto[spreadIndex] ?? 0) + index + 1;
                        return (
                          <li
                            key={index}
                            style={
                              {
                                '--r': ratio,
                                '--strip-tilt': `${TILTS[photo % TILTS.length]}deg`,
                              } as CSSProperties
                            }
                          >
                            <figure className="ca-polaroid">
                              <div className="ca-polaroid-photo">
                                <Sketch
                                  index={photo + spreadIndex}
                                  warmth={((photo * 3) % 7) / 6}
                                />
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
                  </div>
                  <p className="ca-folio" aria-hidden="true">
                    {number}
                  </p>
                  <span className="ca-sheet-shade" aria-hidden="true" />
                  <span className="ca-sheet-cast" aria-hidden="true" />
                </div>
              </section>
            );
          })}

          <section className="ca-page ca-page-closing" data-ca-leaf="" style={{ zIndex: 0 }}>
            <div className="ca-sheet">
              <div className="ca-sheet-body">
                <Seal initials={initials} className="ca-closing-seal" />
                {links.site ? (
                  <nav className="ca-more" aria-label={t('album.kicker')}>
                    <a className="ca-button" href={links.site}>
                      {t('album.siteLink')}
                    </a>
                  </nav>
                ) : null}
              </div>
            </div>
          </section>
        </main>
      </MotionLevelProvider>
    </PieceRoot>
  );
}

'use client';

import { useRef, useState, type CSSProperties } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { SampleArt, Shoreline } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Sea } from './Sea';
import {
  LanguageButton,
  lightProps,
  MotionSwitch,
  Names,
  Section,
  SectionHead,
  useKitMotion,
  useMareaMotion,
} from './shared';

import './theme.css';
import './album.css';

/** Postales que flotan en la portada. */
const DRIFT = 5;
/** Tiras de la galería: cada número es la proporción (ancho / alto) de una foto. */
const WALLS = [
  { id: 'arrival', frames: [1.5, 0.8, 1, 1.5, 0.8] },
  { id: 'ceremony', frames: [0.8, 1.5, 0.8, 1, 1.5, 0.8] },
  { id: 'party', frames: [1, 0.8, 1.5, 0.8] },
] as const;

/**
 * Pieza 3: el álbum de Marea, como vista estática de muestra (el álbum real
 * llega más adelante). En la portada, unas postales flotan sobre la marea: al
 * tocar una, sube al frente. Debajo, las fotos van en tiras horizontales, sin
 * recortes. Todas las imágenes son ilustraciones de la colección.
 */
export default function Album(props: PieceProps) {
  const { data, locale, links, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const motion = useKitMotion(motionFromProps(props));
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(2);

  useMareaMotion(rootRef, motion.level, [locale]);

  // Número de la primera foto de cada tira (las fotos se numeran de corrido).
  const firstPhoto = WALLS.map(
    (_, wallIndex) =>
      DRIFT + WALLS.slice(0, wallIndex).reduce((total, wall) => total + wall.frames.length, 0),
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
      {...lightProps(data)}
    >
      <MotionLevelProvider value={motion}>
        <div className="mr-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>
          <header className="mr-album-hero">
            <span className="mr-sun" aria-hidden="true" />
            <p className="mr-label">{t('album.kicker')}</p>
            <div className="mr-names-box">
              <Names view={view} t={t} />
            </div>
            <p className="mr-lede">{t('album.intro')}</p>
            <p className="mr-sample-note">{t('album.sampleNotice')}</p>
          </header>

          <section className="mr-drift" aria-label={t('album.drift')}>
            {lite ? null : <Sea reach={0.5} />}
            <Shoreline />
            <ul>
              {Array.from({ length: DRIFT }, (_, index) => (
                <li key={index} style={{ '--n': index } as CSSProperties}>
                  <button
                    type="button"
                    className="mr-postcard"
                    aria-pressed={front === index}
                    aria-label={t('album.photo', { number: view.number(index + 1) })}
                    onClick={() => setFront(index)}
                  >
                    <SampleArt index={index} />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {WALLS.map((wall, wallIndex) => (
            <Section
              key={wall.id}
              id={wall.id}
              className="mr-wall"
              tone={wallIndex === 1 ? 'soft' : undefined}
            >
              <SectionHead
                number={view.number(wallIndex + 1, { minimumIntegerDigits: 2 })}
                title={t(`album.wallTitles.${wall.id}`)}
              />
              <p className="mr-label mr-wall-count">
                {t.plural('album.count', wall.frames.length)}
              </p>
              <ul
                className="mr-wall-strip"
                tabIndex={0}
                aria-label={`${t('album.wall', { number: view.number(wallIndex + 1) })} · ${t(`album.wallTitles.${wall.id}`)}`}
              >
                {wall.frames.map((ratio, index) => {
                  const photo = (firstPhoto[wallIndex] ?? 0) + index + 1;
                  return (
                    <li key={index} style={{ '--r': ratio } as CSSProperties}>
                      <figure>
                        <div className="mr-wall-photo">
                          <SampleArt index={photo + wallIndex} />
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
            </Section>
          ))}
        </main>

        {links.site ? (
          <nav className="mr-section mr-more" aria-label={t('album.kicker')}>
            <a className="mr-button" href={links.site}>
              {t('album.siteLink')}
            </a>
          </nav>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}

'use client';

import { useRef, useState, type CSSProperties } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Beams, SampleArt } from './art';
import { fontClassName } from './fonts';
import { roman } from './geometry';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  LanguageButton,
  MotionSwitch,
  Names,
  Section,
  SectionHead,
  useKitMotion,
  usePiedraMotion,
} from './shared';

import './theme.css';
import './album.css';

/** Hornacinas de la portada. */
const NICHES = 5;
/** Salas de la galería: cada número es la proporción (ancho / alto) de una foto. */
const WALLS = [
  { id: 'arrival', frames: [0.75, 1.4, 0.75, 1, 1.4] },
  { id: 'ceremony', frames: [1.4, 0.75, 1, 0.75, 1.4, 0.75] },
  { id: 'party', frames: [1, 0.75, 1.4, 0.75] },
] as const;

/**
 * Pieza 3: el álbum de Piedra, como vista estática de muestra (el álbum real
 * llega más adelante). En la portada, cinco hornacinas en arcada: al tocar una,
 * se acerca y recibe la luz. Debajo, las fotos cuelgan en salas horizontales,
 * sin recortes. Todas las imágenes son ilustraciones de la colección.
 */
export default function Album(props: PieceProps) {
  const { data, locale, links, onLocaleChange } = props;
  const t = getTranslator(locale);
  const motion = useKitMotion(motionFromProps(props));
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(2);

  usePiedraMotion(rootRef, motion.level, [locale]);

  // Número de la primera foto de cada sala (las fotos se numeran de corrido).
  const firstPhoto = WALLS.map(
    (_, wallIndex) =>
      NICHES + WALLS.slice(0, wallIndex).reduce((total, wall) => total + wall.frames.length, 0),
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
        <div className="pd-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>
          <header className="pd-album-hero">
            <Beams />
            <p className="pd-label">{t('album.kicker')}</p>
            <div className="pd-names-box">
              <Names view={view} t={t} />
            </div>
            <p className="pd-lede">{t('album.intro')}</p>
            <p className="pd-sample-note">{t('album.sampleNotice')}</p>
          </header>

          <section className="pd-niches" aria-label={t('album.niches')}>
            <ul>
              {Array.from({ length: NICHES }, (_, index) => (
                <li key={index} style={{ '--n': index - 2 } as CSSProperties}>
                  <button
                    type="button"
                    className="pd-niche-button"
                    aria-pressed={front === index}
                    aria-label={t('album.photo', { number: view.number(index + 1) })}
                    onClick={() => setFront(index)}
                  >
                    <SampleArt index={index} />
                    <span className="pd-niche-number" aria-hidden="true">
                      {roman(index + 1)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {WALLS.map((wall, wallIndex) => (
            <Section
              key={wall.id}
              id={wall.id}
              className="pd-wall"
              tone={wallIndex === 1 ? 'soft' : undefined}
            >
              <SectionHead
                numeral={roman(wallIndex + 1)}
                title={t(`album.wallTitles.${wall.id}`)}
              />
              <p className="pd-label pd-wall-count">
                {t.plural('album.count', wall.frames.length)}
              </p>
              <ul
                className="pd-wall-strip"
                tabIndex={0}
                aria-label={`${t('album.wall', { number: view.number(wallIndex + 1) })} · ${t(`album.wallTitles.${wall.id}`)}`}
              >
                {wall.frames.map((ratio, index) => {
                  const photo = (firstPhoto[wallIndex] ?? 0) + index + 1;
                  return (
                    <li key={index} style={{ '--r': ratio } as CSSProperties}>
                      <figure>
                        <div className="pd-wall-photo">
                          <SampleArt index={photo + wallIndex} />
                        </div>
                        <figcaption>
                          <span aria-hidden="true">{roman(photo)}</span>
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
          <nav className="pd-section pd-more" aria-label={t('album.kicker')}>
            <a className="pd-button" href={links.site}>
              {t('album.siteLink')}
            </a>
          </nav>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}

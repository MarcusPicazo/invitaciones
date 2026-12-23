'use client';

import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Monogram, SampleArt } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  ChapterHead,
  initialsOf,
  LanguageButton,
  MotionSwitch,
  Names,
  useVeloMotion,
} from './shared';

import './theme.css';
import './album.css';

/** Tarjetas del anillo de la portada. */
const RING = 8;
/** Paredes de la galería: cada número es la proporción (ancho / alto) de un cuadro. */
const WALLS = [
  { id: 'ceremony', frames: [0.8, 1.5, 1, 0.8, 1.5] },
  { id: 'party', frames: [1.5, 0.8, 0.8, 1, 1.5, 0.8] },
  { id: 'portraits', frames: [0.8, 1, 0.8, 1.5] },
] as const;

/**
 * Pieza 3: el álbum de Velo, como vista estática de muestra (el álbum real
 * llega más adelante). La portada es un anillo de fotos que gira alrededor del
 * monograma; debajo, las fotos cuelgan en paredes de galería horizontales, sin
 * recortes. Todas las imágenes son ilustraciones de la colección.
 */
export default function Album(props: PieceProps) {
  const { data, locale, links, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const motion = motionFromProps(props);
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const turn = useRef(0);
  const drag = useRef<{ x: number; turn: number } | null>(null);
  const initials = initialsOf(view);

  useVeloMotion(rootRef, motion.level, [locale]);

  // El anillo solo gira mientras se ve.
  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    const watcher = new IntersectionObserver((entries) => {
      ring.dataset.onscreen = entries.some((entry) => entry.isIntersecting) ? 'true' : 'false';
    });
    watcher.observe(ring);
    return () => watcher.disconnect();
  }, []);

  const setTurn = (degrees: number) => {
    turn.current = degrees;
    ringRef.current?.style.setProperty('--vl-turn', `${degrees.toFixed(1)}deg`);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: event.clientX, turn: turn.current };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current) setTurn(drag.current.turn + (event.clientX - drag.current.x) * 0.35);
  };
  const onPointerEnd = () => {
    drag.current = null;
  };

  // Número de la primera foto de cada pared (las fotos se numeran de corrido).
  const firstPhoto = WALLS.map((_, wallIndex) =>
    WALLS.slice(0, wallIndex).reduce((total, wall) => total + wall.frames.length, 0),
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
        <div className="vl-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>
          <header className="vl-album-hero">
            <p className="vl-label vl-hero-tag">{t('album.kicker')}</p>
            <div className="vl-names-box">
              <Names view={view} t={t} />
            </div>
            <p className="vl-lede">{t('album.intro')}</p>
            <p className="vl-sample-note">{t('album.sampleNotice')}</p>
          </header>

          <section className="vl-ring-wrap" aria-label={t('album.ring')}>
            <div
              ref={ringRef}
              className="vl-ring"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerEnd}
              onPointerCancel={onPointerEnd}
              onPointerLeave={onPointerEnd}
            >
              <div className="vl-ring-stage">
                <div className="vl-ring-auto">
                  <div className="vl-ring-spin">
                    {Array.from({ length: RING }, (_, index) => (
                      <div
                        key={index}
                        className="vl-ring-card"
                        style={{ '--n': index } as CSSProperties}
                        aria-hidden="true"
                      >
                        <SampleArt index={index} />
                      </div>
                    ))}
                  </div>
                </div>
                <Monogram initials={initials} className="vl-ring-mono" />
              </div>
            </div>
            <div className="vl-ring-controls">
              <button
                type="button"
                className="vl-pill"
                aria-label={kit('track.previous')}
                onClick={() => setTurn(turn.current + 360 / RING)}
              >
                ←
              </button>
              <p className="vl-label">{t('album.ringHint')}</p>
              <button
                type="button"
                className="vl-pill"
                aria-label={kit('track.next')}
                onClick={() => setTurn(turn.current - 360 / RING)}
              >
                →
              </button>
            </div>
          </section>

          {WALLS.map((wall, wallIndex) => (
            <section key={wall.id} className="vl-section vl-wall">
              <ChapterHead
                number={view.number(wallIndex + 1, { minimumIntegerDigits: 2 })}
                title={t(`album.wallTitles.${wall.id}`)}
              />
              <p className="vl-label vl-wall-count">
                {t.plural('album.count', wall.frames.length)}
              </p>
              <ul
                className="vl-wall-strip"
                tabIndex={0}
                aria-label={`${t('album.wall', { number: view.number(wallIndex + 1) })} · ${t(`album.wallTitles.${wall.id}`)}`}
              >
                {wall.frames.map((ratio, index) => {
                  const photo = (firstPhoto[wallIndex] ?? 0) + index + 1;
                  return (
                    <li key={index} style={{ '--r': ratio } as CSSProperties}>
                      <figure>
                        <div className="vl-wall-photo">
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
            </section>
          ))}
        </main>

        {links.site ? (
          <nav className="vl-section vl-more" aria-label={t('album.kicker')}>
            <a className="vl-button" href={links.site}>
              {t('album.siteLink')}
            </a>
          </nav>
        ) : null}
      </MotionLevelProvider>
    </PieceRoot>
  );
}

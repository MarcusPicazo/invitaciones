'use client';

import { Fragment, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';

import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { BigWord } from '../_runtime/motion-kit/BigWord';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';
import { Pinned } from '../_runtime/motion-kit/Pinned';

import { Monogram, SampleArt, StoryArt } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import { Cut, Paper, Scrub, Veil, type Tone } from './scenes';
import { initialsOf, LanguageButton, MotionSwitch, Names, useVeloMotion } from './shared';

import './theme.css';
import './album.css';

/** Tarjetas del anillo de la portada. */
const RING = 8;
/** Paredes de la galería: cada número es la proporción (ancho / alto) de un cuadro. */
const WALLS = [
  { id: 'ceremony', tone: 'soft', align: 'left', frames: [0.8, 1.5, 1, 0.8, 1.5] },
  { id: 'party', tone: 'ink', align: 'right', frames: [1.5, 0.8, 0.8, 1, 1.5, 0.8] },
  { id: 'portraits', tone: 'paint', align: 'center', frames: [0.8, 1, 0.8, 1.5] },
] as const satisfies readonly {
  id: string;
  tone: Tone;
  align: 'left' | 'right' | 'center';
  frames: readonly number[];
}[];

/** Posturas del velo en cada capítulo del álbum. */
const VEIL = {
  ring: { x: 90, y: 50, rotate: 84, opacity: 0.85 },
  ceremony: { x: 50, y: 8, rotate: -3, opacity: 0.8 },
  party: { x: 8, y: 50, rotate: 96, opacity: 0.38 },
  portraits: { x: 50, y: 93, rotate: 4, opacity: 0.8 },
  last: { x: 50, y: 50, scale: 1.8, rotate: -18, opacity: 0 },
} as const;

/**
 * La última foto, en su marco. Va dos veces: pintada dentro del brochazo que
 * abre la escena (quieta) y en la escena misma, que la toma en el mismo sitio y
 * la hace crecer. Es un adorno: quien escucha la pieza lee el texto de la escena.
 */
function LastArt() {
  return (
    <div className="vl-last-art" aria-hidden="true">
      <span className="vl-last-mat" />
      <div className="vl-last-pic">
        <div className="vl-last-move">
          {(['bg', 'subject', 'fg'] as const).map((layer) => (
            <div key={layer} className="vl-last-layer" data-depth={layer}>
              <StoryArt index={1} layer={layer} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Pares tipográficos cuya familia de títulos tiene eje de peso. */
const VARIABLE_PAIRS = new Set(['editorial', 'romantica']);

/**
 * Pieza 3: el álbum de Velo, como vista de muestra (el álbum real llega más
 * adelante). La portada es un anillo de fotos alrededor del monograma que gira
 * y crece con el scroll, sobre la palabra gigante; cada pared de la galería
 * llega pintada por un brochazo con su título enorme, y la última foto crece
 * hasta ocupar toda la pantalla. Todas las imágenes son arte de la colección.
 */
export default function Album(props: PieceProps) {
  const { data, locale, links, onLocaleChange } = props;
  const t = getTranslator(locale);
  const kit = getKitTranslator(locale);
  const motion = motionFromProps(props);
  const view = createEventView(data, locale);
  const weight = VARIABLE_PAIRS.has(data.appearance.fontPair ?? manifest.defaultFontPair)
    ? ([400, 700] as const)
    : undefined;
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
        <Paper />
        <Veil states={VEIL} />
        <div className="vl-top">
          <MotionSwitch locale={locale} />
          <LanguageButton data={data} locale={locale} onLocaleChange={onLocaleChange} />
        </div>

        <main>
          <Pinned as="header" className="vl-album-hero" length={1.5} chapter="ring">
            <div className="vl-album-top">
              <div className="vl-names-box">
                <Names view={view} t={t} />
              </div>
              <p className="vl-sample-note">{t('album.sampleNotice')}</p>
            </div>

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
                  <div className="vl-ring-scroll">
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
                <p className="vl-ring-hint">{t('album.ringHint')}</p>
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

            <BigWord className="vl-album-word" text={t('album.kicker')} weight={weight} />
          </Pinned>

          {WALLS.map((wall, wallIndex) => (
            <Fragment key={wall.id}>
              <Cut
                from={wallIndex === 0 ? 'bg' : (WALLS[wallIndex - 1]?.tone ?? 'bg')}
                to={wall.tone}
                hold={wallIndex === 0}
                order={wallIndex + 1}
                align={wall.align}
                mark={view.number(wallIndex + 1, { minimumIntegerDigits: 2 })}
              >
                <div className="vl-wall-head">
                  <BigWord
                    as="h2"
                    className="vl-wall-title"
                    text={t(`album.wallTitles.${wall.id}`)}
                    weight={weight}
                  />
                  <p className="vl-wall-count">{t.plural('album.count', wall.frames.length)}</p>
                </div>
              </Cut>
              <Scrub
                as="section"
                className={`vl-wall vl-t-${wall.tone} vl-o${wallIndex + 1}`}
                data-chapter={wall.id}
                aria-label={t(`album.wallTitles.${wall.id}`)}
              >
                <ul
                  className="vl-wall-strip vl-up"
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
              </Scrub>
            </Fragment>
          ))}

          <Cut from="paint" to="bg" order={WALLS.length + 1} bare>
            <LastArt />
          </Cut>
          <Pinned className="vl-last vl-t-bg" length={1.6} chapter="last" label={t('album.kicker')}>
            <LastArt />
            <div className="vl-last-text">
              <p className="vl-last-line">{t('album.intro')}</p>
              {links.site ? (
                <a className="vl-button" href={links.site}>
                  {t('album.siteLink')}
                </a>
              ) : null}
            </div>
          </Pinned>
        </main>
      </MotionLevelProvider>
    </PieceRoot>
  );
}

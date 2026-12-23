'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

import { mediaForSlot } from '../_contract/appearance';
import { createEventView } from '../_contract/event-view';
import type { PieceProps } from '../_contract/types';
import { PieceRoot } from '../_runtime';
import { onVisibleTick } from '../_runtime/motion-kit/clock';
import { MediaFrame } from '../_runtime/motion-kit/MediaFrame';
import { MotionLevelProvider, motionFromProps } from '../_runtime/motion-kit/MotionLevel';

import { Horizon, Plate } from './art';
import { fontClassName } from './fonts';
import { manifest } from './manifest';
import { getTranslator } from './messages';
import {
  Controls,
  initialsOf,
  Names,
  Section,
  StarCurtain,
  useConstelacionMotion,
  useKitMotion,
  useStarCurtain,
} from './shared';
import { Sky } from './Sky';
import { sphereSpots } from './stars';

import './theme.css';
import './album.css';

/** Fotos de la esfera. */
const SPOTS = sphereSpots(18, 50);
/** Grados que gira cada flecha. */
const STEP = 45;
/** Tiras de la galería: cada número es la proporción (ancho / alto) de una foto. */
const WALLS = [
  { id: 'ceremony', frames: [0.8, 1, 0.8, 0.7, 0.8] },
  { id: 'dinner', frames: [1, 0.8, 0.7, 0.8, 1, 0.8] },
  { id: 'dance', frames: [0.7, 0.8, 1, 0.8] },
] as const;

/**
 * Pieza 3 · el álbum de Constelación, como vista estática de muestra (el álbum
 * real llega más adelante). La portada es una esfera de fotos en CSS 3D que
 * gira alrededor de la estrella doble de la pareja: se arrastra con el dedo o
 * se gira con las flechas. Debajo, las fotos van en tiras horizontales, sin
 * recortes. Las imágenes son láminas de la colección mientras no haya fotos.
 */
export default function Album(props: PieceProps) {
  const { data, locale, links, lite, onLocaleChange } = props;
  const t = getTranslator(locale);
  const motion = useKitMotion(motionFromProps(props));
  const { level } = motion;
  const view = createEventView(data, locale);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const turn = useRef({ goal: 0, now: 0 });
  const { ref: curtainRef, play: playCurtain, follow: followLink } = useStarCurtain();
  const initials = initialsOf(view);
  const photos = mediaForSlot(manifest, data.appearance, 'album');

  useConstelacionMotion(rootRef, level, [locale]);

  const write = (degrees: number) =>
    stageRef.current?.style.setProperty('--co-turn', `${degrees.toFixed(2)}deg`);

  /** Las flechas: un paso de esfera. Sin movimiento, el giro es inmediato. */
  const step = (direction: 1 | -1) => {
    turn.current.goal += direction * STEP;
    if (level === 'minimo') {
      turn.current.now = turn.current.goal;
      write(turn.current.now);
    }
  };

  // La esfera sigue al dedo con inercia y, en `cine`, gira sola muy despacio.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || level === 'minimo') return;
    const state = turn.current;
    let drag: { id: number; x: number; goal: number } | undefined;
    const onDown = (event: PointerEvent) => {
      drag = { id: event.pointerId, x: event.clientX, goal: state.goal };
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      state.goal = drag.goal + (event.clientX - drag.x) * 0.42;
    };
    const onUp = (event: PointerEvent) => {
      if (drag && event.pointerId === drag.id) drag = undefined;
    };
    stage.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    const stop = onVisibleTick(stage, (_time, deltaMs) => {
      const dt = Math.min(deltaMs, 100) / 1000;
      if (level === 'cine' && !lite && !drag) state.goal += dt * 5;
      const next = state.now + (state.goal - state.now) * Math.min(1, dt * 6);
      if (Math.abs(next - state.now) < 0.005) return;
      state.now = next;
      write(next);
    });
    return () => {
      stop();
      stage.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [level, lite]);

  // Número de la primera foto de cada tira (las fotos se numeran de corrido).
  const firstPhoto = WALLS.map(
    (_, wallIndex) =>
      SPOTS.length +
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
        <Sky lite={lite} awake={level !== 'minimo'} />
        <StarCurtain ref={curtainRef} initials={initials} />

        <Controls
          data={data}
          locale={locale}
          onLocaleChange={onLocaleChange}
          play={playCurtain}
          label={t('common.controls')}
        />

        <main className="co-main">
          <div className="co-album-top">
            <header className="co-album-hero">
              <p className="co-label">{t('album.label')}</p>
              <Names view={view} and={t('common.and')} />
              <p className="co-album-hero__title">{t('album.title')}</p>
              <p className="co-text">{t('album.intro')}</p>
            </header>

            <section className="co-sphere" aria-label={t('album.sphere')}>
              <div ref={stageRef} className="co-sphere__stage">
                <div className="co-sphere__spin">
                  <span className="co-sphere__ring" aria-hidden="true" />
                  <span className="co-sphere__ring" aria-hidden="true" />
                  <span className="co-sphere__ring" aria-hidden="true" />
                  <ul>
                    {SPOTS.map((spot, index) => {
                      const photo = photos[index];
                      const label = t('album.photo', { number: view.number(index + 1) });
                      return (
                        <li
                          key={index}
                          style={
                            {
                              '--yaw': `${spot.yaw}deg`,
                              '--pitch': `${spot.pitch}deg`,
                            } as CSSProperties
                          }
                        >
                          {photo && photo.kind === 'image' ? (
                            <MediaFrame
                              media={{ ...photo, kind: 'image', alt: label }}
                              fallback={<Plate index={index} />}
                              aspect="4:5"
                              lite={lite}
                            />
                          ) : (
                            <Plate index={index} label={label} />
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
              <div className="co-sphere__controls">
                <button
                  type="button"
                  className="co-pill co-pill--icon"
                  aria-label={t('album.previous')}
                  onClick={() => step(1)}
                >
                  <span aria-hidden="true">←</span>
                </button>
                <p className="co-label">{t('album.sphereHint')}</p>
                <button
                  type="button"
                  className="co-pill co-pill--icon"
                  aria-label={t('album.next')}
                  onClick={() => step(-1)}
                >
                  <span aria-hidden="true">→</span>
                </button>
              </div>
              <p className="co-note">{t('album.sample')}</p>
            </section>
          </div>

          {WALLS.map((wall, wallIndex) => (
            <Section
              key={wall.id}
              id={wall.id}
              className="co-wall"
              order={wallIndex}
              title={t(`album.walls.${wall.id}`)}
            >
              <p className="co-label">{t.plural('album.count', wall.frames.length)}</p>
              <ul
                className="co-wall__strip"
                tabIndex={0}
                aria-label={`${t('album.wall', { number: view.number(wallIndex + 1) })} · ${t(`album.walls.${wall.id}`)}`}
              >
                {wall.frames.map((ratio, index) => {
                  const number = (firstPhoto[wallIndex] ?? 0) + index + 1;
                  return (
                    <li key={index} style={{ '--r': ratio } as CSSProperties}>
                      <figure>
                        <Plate
                          index={number + wallIndex}
                          label={t('album.photo', { number: view.number(number) })}
                        />
                        <figcaption aria-hidden="true">
                          {view.number(number, { minimumIntegerDigits: 2 })}
                        </figcaption>
                      </figure>
                    </li>
                  );
                })}
              </ul>
            </Section>
          ))}
        </main>

        {links.site || links.invitation ? (
          <nav className="co-section co-more" aria-label={t('album.label')}>
            <div className="co-more__links" data-co-rise="">
              {links.site ? (
                <a className="co-button" href={links.site} onClick={followLink}>
                  {t('album.siteLink')}
                </a>
              ) : null}
              {links.invitation ? (
                <a
                  className="co-button co-button--ghost"
                  href={links.invitation}
                  onClick={followLink}
                >
                  {t('album.invitationLink')}
                </a>
              ) : null}
            </div>
          </nav>
        ) : null}

        <footer className="co-landing">
          <Horizon />
        </footer>
      </MotionLevelProvider>
    </PieceRoot>
  );
}

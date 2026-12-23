'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { preload } from 'react-dom';

import { loadKitGsap } from './clock';
import { gsapEase } from './easings';
import { allows, type MotionLevel } from './levels';
import {
  focalToObjectPosition,
  isPlayable,
  parseAspect,
  pipTransform,
  shouldAutoplay,
  type MediaItem,
  type PipCorner,
} from './mediaFrame.logic';
import { useMotionLevel } from './MotionLevel';

import './MediaFrame.css';

/**
 * MediaFrame · una foto o un video del cliente dentro de su marco.
 *
 * Cómo se usa desde una colección: un `MediaFrame` por espacio de medios
 * (`mediaSlots`). Si el cliente no llenó el espacio, se pinta `fallback` (el
 * arte de la colección), nunca un hueco.
 *
 * ```tsx
 * <MediaFrame
 *   media={data.appearance.media.cover?.[0]}
 *   fallback={<CoverArt />}
 *   aspect="4:5"
 *   priority
 *   lite={lite}
 *   labels={{ play: t('media.play'), pause: t('media.pause') }}
 *   sample={mode === 'demo'}
 *   sampleLabel={t('media.sample')}
 * />
 * ```
 *
 * Video: siempre sin audio, en bucle y con póster (sin póster se pinta el
 * respaldo). Se reproduce solo mientras está en pantalla, y nunca en `minimo`,
 * en modo ligero, con ahorro de datos ni en 2G/3G: ahí queda el póster con un
 * botón para verlo a propósito (por eso conviene pasar siempre `labels`).
 *
 * `variant="pip"` (solo `cine`): al bajar, el medio se encoge a una miniatura
 * en una esquina y acompaña la lectura hasta `pip.until` o `pip.distance`.
 */
export interface MediaFrameLabels {
  /** "Reproducir el video". */
  play: string;
  /** "Pausar el video". */
  pause: string;
}

export interface PipOptions {
  /** Esquina donde se queda la miniatura. Por defecto, abajo a la derecha. */
  corner?: PipCorner;
  /** Ancho de la miniatura en píxeles. Por defecto, el 36 % de la ventana (máximo 220). */
  width?: number;
  /** Separación del borde de la ventana. */
  margin?: number;
  /** Selector del elemento donde la miniatura se suelta (cuando su final llega al final de la ventana). */
  until?: string;
  /** Si no hay `until`: cuántas ventanas de scroll acompaña. Por defecto 2. */
  distance?: number;
}

export interface MediaFrameProps {
  media?: MediaItem | null;
  /** Arte de la colección para cuando el espacio está vacío o el medio falla. */
  fallback: ReactNode;
  /** Proporción del marco: `"4:5"`, `"3:2"`, `"1:1"`, `"16:9"`… */
  aspect?: string;
  /** `cover` recorta alrededor del punto focal; `contain` muestra todo. */
  fit?: 'cover' | 'contain';
  /** Marca el medio como muestra (demos) con la etiqueta visible `sampleLabel`. */
  sample?: boolean;
  sampleLabel?: string;
  /** Es la imagen principal de la pantalla: se pide con prioridad y sin carga diferida. */
  priority?: boolean;
  /** Modo ligero de la pieza: el video no se reproduce solo. */
  lite?: boolean;
  variant?: 'inline' | 'pip';
  pip?: PipOptions;
  labels?: MediaFrameLabels;
  className?: string;
  /** Fuerza el nivel en lugar de leerlo del contexto. */
  level?: MotionLevel;
}

interface ConnectionLike extends EventTarget {
  saveData?: boolean;
  effectiveType?: string;
}

const connection = (): ConnectionLike | undefined =>
  (navigator as Navigator & { connection?: ConnectionLike }).connection;

function subscribeToConnection(onChange: () => void) {
  const link = connection();
  link?.addEventListener?.('change', onChange);
  return () => link?.removeEventListener?.('change', onChange);
}

/** `"1|3g"`: ahorro de datos y tipo de red, en un texto estable para React. */
const readConnection = () =>
  `${connection()?.saveData ? 1 : 0}|${connection()?.effectiveType ?? ''}`;

export function MediaFrame({
  media,
  fallback,
  aspect = '4:5',
  fit = 'cover',
  sample = false,
  sampleLabel,
  priority = false,
  lite = false,
  variant = 'inline',
  pip,
  labels,
  className,
  level: forcedLevel,
}: MediaFrameProps) {
  const contextLevel = useMotionLevel();
  const level = forcedLevel ?? contextLevel;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  /** El invitado pausó a propósito: no se reanuda sola al volver a la pantalla. */
  const pausedByGuest = useRef(false);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);

  const [saveData, effectiveType] = useSyncExternalStore(
    subscribeToConnection,
    readConnection,
    () => '0|',
  ).split('|');

  const shown = isPlayable(media) && failedSrc !== media.src ? media : null;
  const isVideo = shown?.kind === 'video';
  const autoplay =
    isVideo && shouldAutoplay({ level, lite, saveData: saveData === '1', effectiveType });
  const pipOn = variant === 'pip' && shown !== null && allows.depth(level);
  const src = shown?.src;

  if (priority && shown) {
    const first = shown.kind === 'video' ? shown.poster : shown.src;
    if (first) preload(first, { as: 'image', fetchPriority: 'high' });
  }

  // Reproducción automática: solo mientras el video está en pantalla y la pestaña visible.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !autoplay || !src) return;
    let onScreen = false;
    const sync = () => {
      if (onScreen && document.visibilityState === 'visible' && !pausedByGuest.current) {
        video.muted = true;
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    const watcher = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        sync();
      },
      { threshold: 0.2 },
    );
    watcher.observe(video);
    document.addEventListener('visibilitychange', sync);
    return () => {
      watcher.disconnect();
      document.removeEventListener('visibilitychange', sync);
      video.pause();
    };
  }, [autoplay, src]);

  // Picture-in-picture: el escenario se fija y su contenido se encoge hacia la esquina.
  const pipCorner = pip?.corner ?? 'bottom-right';
  const pipWidth = pip?.width;
  const pipMargin = pip?.margin ?? 16;
  const pipUntil = pip?.until;
  const pipDistance = pip?.distance ?? 2;
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const body = bodyRef.current;
    if (!pipOn || !root || !stage || !body) return;
    let cancelled = false;
    let context: { revert: () => void } | undefined;

    void loadKitGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const target = () =>
        pipTransform({
          // Fijado, el medio queda pegado arriba, en su misma columna.
          frame: {
            left: root.getBoundingClientRect().left,
            top: 0,
            width: root.offsetWidth,
            height: root.offsetHeight,
          },
          viewport: { width: window.innerWidth, height: window.innerHeight },
          corner: pipCorner,
          width: pipWidth ?? Math.min(window.innerWidth * 0.36, 220),
          margin: pipMargin,
        });
      context = gsap.context(() => {
        const endTrigger = pipUntil ? document.querySelector(pipUntil) : null;
        ScrollTrigger.create({
          trigger: root,
          start: 'top top',
          ...(endTrigger
            ? { endTrigger, end: 'bottom bottom' }
            : { end: () => `+=${Math.round(window.innerHeight * pipDistance)}` }),
          pin: stage,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
        gsap.to(body, {
          x: () => target().x,
          y: () => target().y,
          scale: () => target().scale,
          // El botón del video se agranda en la misma medida: sigue midiendo 44 px.
          '--mk-media-pip': () => target().scale,
          transformOrigin: () => target().origin,
          ease: gsapEase('quint'),
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: () => `+=${Math.round(window.innerHeight * 0.6)}`,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
      }, root);
    });

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [pipOn, pipCorner, pipWidth, pipMargin, pipUntil, pipDistance]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      pausedByGuest.current = false;
      video.muted = true;
      void video.play().catch(() => {});
    } else {
      pausedByGuest.current = true;
      video.pause();
    }
  };

  const ratio = parseAspect(aspect) ?? parseAspect('4:5');
  const position: CSSProperties | undefined =
    fit === 'cover' ? { objectPosition: focalToObjectPosition(shown?.focal) } : undefined;

  return (
    <div
      ref={rootRef}
      className={className ? `mk-media ${className}` : 'mk-media'}
      data-kind={shown ? shown.kind : 'fallback'}
      data-fit={fit}
      data-pip={pipOn}
      data-autoplay={isVideo ? autoplay : undefined}
      data-playing={isVideo ? playing : undefined}
      style={{ aspectRatio: ratio?.css }}
    >
      <div ref={stageRef} className="mk-media__stage">
        <div ref={bodyRef} className="mk-media__body">
          {shown?.kind === 'image' ? (
            // eslint-disable-next-line @next/next/no-img-element -- las piezas no dependen de Next
            <img
              className="mk-media__asset"
              src={shown.src}
              alt={shown.alt ?? ''}
              width={shown.width}
              height={shown.height}
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              style={position}
              onError={() => setFailedSrc(shown.src)}
            />
          ) : null}
          {shown?.kind === 'video' ? (
            <video
              ref={videoRef}
              className="mk-media__asset"
              src={shown.src}
              poster={shown.poster}
              width={shown.width}
              height={shown.height}
              muted
              playsInline
              loop
              preload="none"
              disablePictureInPicture
              aria-label={shown.alt || undefined}
              style={position}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onError={() => setFailedSrc(shown.src)}
            />
          ) : null}
          {shown ? null : <div className="mk-media__fallback">{fallback}</div>}
          {shown && sample && sampleLabel ? (
            <span className="mk-media__sample">{sampleLabel}</span>
          ) : null}
          {isVideo && labels ? (
            <button
              type="button"
              className="mk-media__control"
              aria-label={playing ? labels.pause : labels.play}
              onClick={toggle}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                {playing ? (
                  <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />
                ) : (
                  <path d="M4 2l10 6-10 6z" />
                )}
              </svg>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

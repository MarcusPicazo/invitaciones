'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { readHardwareHints } from './level';
import { focalToObjectPosition, posterOnly, type FocalPoint } from './media-frame.logic';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

interface MediaBase {
  src: string;
  /** Texto alternativo. Vacío = adorno. */
  alt?: string;
  /** Punto de interés para el recorte (0..1). Por defecto el centro. */
  focal?: FocalPoint;
  /** Tamaño real, para reservar el espacio y evitar saltos. */
  width?: number;
  height?: number;
}

export interface ImageMedia extends MediaBase {
  kind: 'image';
  srcSet?: string;
  sizes?: string;
}

export interface VideoMedia extends MediaBase {
  kind: 'video';
  /** Obligatorio: es lo que se ve mientras carga, con datos lentos y en `minimo`. */
  poster: string;
}

export type FrameMedia = ImageMedia | VideoMedia;

interface MediaFrameProps {
  /** La foto o el video del cliente. Sin medio se pinta `fallback`. */
  media?: FrameMedia | null;
  /** El arte de la colección para cuando el espacio está vacío. */
  fallback: ReactNode;
  /** Proporción del marco (`aspect-ratio`), p. ej. `"4 / 5"`. */
  aspect?: string;
  /** `cover` recorta con el punto focal; `contain` nunca recorta. */
  fit?: 'cover' | 'contain';
  /** Para el medio que es lo primero que se ve: se carga de inmediato. */
  priority?: boolean;
  /** Modo ligero de la pieza (`PieceProps.lite`): de un video solo el poster. */
  lite?: boolean;
  level?: MotionLevel;
  className?: string;
}

/**
 * Marco para la foto o el video del cliente.
 *
 * - Carga diferida y recorte por punto focal (`object-position`).
 * - Video siempre `muted playsInline loop`; arranca al entrar en pantalla y se
 *   pausa al salir. Con ahorro de datos, 2G/3G, modo ligero o `minimo` se
 *   queda en el poster.
 * - Sin medio, pinta el arte de la colección (`fallback`).
 *
 * No usa `next/image`: las piezas no dependen de servicios.
 */
export function MediaFrame({
  media,
  fallback,
  aspect,
  fit = 'cover',
  priority = false,
  lite = false,
  level: levelProp,
  className,
}: MediaFrameProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const isVideo = media?.kind === 'video';

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !isVideo || typeof IntersectionObserver !== 'function') return;
    const hints = readHardwareHints();
    if (posterOnly({ level, lite, saveData: hints.saveData, effectiveType: hints.effectiveType })) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setPlaying(entries[entries.length - 1]?.isIntersecting ?? false),
      { rootMargin: '120px' },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      setPlaying(false);
    };
  }, [isVideo, level, lite]);

  // El video se monta la primera vez que entra en pantalla y ya no se desmonta.
  const [mounted, setMounted] = useState(false);
  if (playing && !mounted) setMounted(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) void video.play()?.catch(() => {});
    else video.pause();
  }, [playing, mounted]);

  const classes = className ? `mk-media ${className}` : 'mk-media';
  const style = {
    aspectRatio: aspect,
    '--mk-media-fit': fit,
    '--mk-media-position': focalToObjectPosition(media?.focal),
  } as CSSProperties;

  if (!media) {
    return (
      <div
        ref={rootRef}
        className={classes}
        data-kind="fallback"
        data-mk-level={level}
        style={style}
      >
        {fallback}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={classes}
      data-kind={media.kind}
      data-mk-level={level}
      style={style}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- las piezas no dependen del optimizador de imágenes */}
      <img
        className="mk-media-el"
        src={media.kind === 'video' ? media.poster : media.src}
        srcSet={media.kind === 'image' ? media.srcSet : undefined}
        sizes={media.kind === 'image' ? media.sizes : undefined}
        alt={media.alt ?? ''}
        width={media.width}
        height={media.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        draggable={false}
      />
      {media.kind === 'video' && mounted ? (
        <video
          ref={videoRef}
          className="mk-media-el mk-media-video"
          src={media.src}
          poster={media.poster}
          muted
          playsInline
          loop
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
        />
      ) : null}
    </div>
  );
}

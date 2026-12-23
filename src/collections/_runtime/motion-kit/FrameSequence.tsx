'use client';

import { useRef, type CSSProperties, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';
import { useMotion } from '../motion';

import { fitRect, frameAt, frameStride, nearestLoaded, preloadPlan } from './frame-sequence.logic';
import { isSlowConnection, pixelRatioFor, readHardwareHints } from './level';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

interface FrameSequenceProps {
  /** Número total de cuadros. */
  count: number;
  /** Dirección del cuadro `index` (de 0 a `count - 1`). WebP recomendado. */
  src: (index: number) => string;
  /** Imagen fija: se ve desde el primer pintado, sin JavaScript y en `minimo`. */
  poster: string;
  /** Texto alternativo del poster. Vacío = adorno. */
  alt?: string;
  /** Tamaño de los cuadros en px, para reservar proporción. */
  width: number;
  height: number;
  /** Primer y último cuadro del tramo (por defecto, toda la secuencia). */
  start?: number;
  end?: number;
  /** Largo del tramo de scroll en alturas de pantalla. Por defecto 3. */
  length?: number;
  fit?: 'cover' | 'contain';
  /** Cuántas descargas a la vez. Por defecto 4. */
  concurrency?: number;
  /** Contenido encima de la secuencia (textos que "coloca" el personaje). */
  children?: ReactNode;
  level?: MotionLevel;
  className?: string;
}

/**
 * Secuencia de cuadros que avanza con el scroll, dibujada en un canvas fijado.
 * En iPhone va más suave que WebGL.
 *
 * - El poster está en el HTML; el canvas se dibuja encima cuando hay cuadros.
 * - Precarga por rangos: primero lo cercano al scroll, luego una pasada gruesa
 *   y al final el resto. Si un cuadro aún no llega, se pinta el más cercano.
 * - `suave` usa uno de cada dos cuadros y limita el `devicePixelRatio` a 1.5.
 * - `minimo`, ahorro de datos, 2G/3G o canvas no disponible: solo el poster,
 *   sin fijar la sección.
 */
export function FrameSequence({
  count,
  src,
  poster,
  alt = '',
  width,
  height,
  start = 0,
  end,
  length = 3,
  fit = 'cover',
  concurrency = 4,
  children,
  level: levelProp,
  className,
}: FrameSequenceProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const srcRef = useRef(src);
  const last = Math.min(end ?? count - 1, count - 1);

  useMotion(
    rootRef,
    level !== 'minimo' && last > start,
    ({ ScrollTrigger, root }) => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      const hints = readHardwareHints();
      if (!canvas || !context || hints.saveData || isSlowConnection(hints.effectiveType)) return;
      srcRef.current = src;

      const stride = frameStride(level);
      const images = new Map<number, HTMLImageElement>();
      const loaded = new Set<number>();
      const loading = new Set<number>();
      let current = start;
      let drawn = -1;
      let disposed = false;

      const resize = () => {
        const box = canvas.getBoundingClientRect();
        const ratio = pixelRatioFor(level, window.devicePixelRatio);
        canvas.width = Math.round(box.width * ratio);
        canvas.height = Math.round(box.height * ratio);
        drawn = -1;
        draw();
      };

      const draw = () => {
        const frame = nearestLoaded(current, loaded);
        const image = images.get(frame);
        if (!image || frame === drawn || canvas.width === 0) return;
        const rect = fitRect(
          { width: image.naturalWidth || width, height: image.naturalHeight || height },
          canvas,
          fit,
        );
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, rect.x, rect.y, rect.width, rect.height);
        drawn = frame;
        root.setAttribute('data-live', '');
      };

      const pump = () => {
        if (disposed) return;
        const queue = preloadPlan(start, last, current, { stride }).filter(
          (frame) => !loaded.has(frame) && !loading.has(frame),
        );
        while (loading.size < concurrency && queue.length > 0) {
          const frame = queue.shift();
          if (frame === undefined) break;
          const image = new Image();
          image.decoding = 'async';
          loading.add(frame);
          const settle = (ok: boolean) => {
            loading.delete(frame);
            if (disposed) return;
            if (ok) {
              images.set(frame, image);
              loaded.add(frame);
              draw();
            }
            pump();
          };
          image.onload = () => settle(true);
          image.onerror = () => settle(false);
          image.src = srcRef.current(frame);
        }
      };

      resize();
      const observer =
        typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : undefined;
      observer?.observe(canvas);
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          const next = frameAt(self.progress, start, last, stride);
          if (next === current) return;
          current = next;
          draw();
          pump();
        },
      });
      pump();

      return () => {
        disposed = true;
        observer?.disconnect();
        images.forEach((image) => {
          image.onload = null;
          image.onerror = null;
        });
        root.removeAttribute('data-live');
      };
    },
    [count, start, last, fit, concurrency, level, width, height],
  );

  return (
    <section
      ref={rootRef}
      className={className ? `mk-frames ${className}` : 'mk-frames'}
      data-mk-level={level}
      style={{ '--mk-frames-length': length, '--mk-media-fit': fit } as CSSProperties}
    >
      <div className="mk-frames-pin">
        {/* eslint-disable-next-line @next/next/no-img-element -- las piezas no dependen del optimizador de imágenes */}
        <img
          className="mk-frames-poster"
          src={poster}
          alt={alt}
          width={width}
          height={height}
          decoding="async"
          draggable={false}
        />
        {level === 'minimo' ? null : (
          <canvas ref={canvasRef} className="mk-frames-canvas" aria-hidden="true" />
        )}
        {children ? <div className="mk-frames-content">{children}</div> : null}
      </div>
    </section>
  );
}

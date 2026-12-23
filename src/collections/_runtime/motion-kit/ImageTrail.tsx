'use client';

import { useRef, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';
import { useMotion } from '../motion';

import { durationFor, GSAP_EASES } from './easings';
import { nextSlot, shouldSpawn, trailPoolSize, type TrailPoint } from './image-trail.logic';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

interface ImageTrailProps {
  /** Direcciones de las fotos. Se usan en orden, en ciclo. */
  images: readonly string[];
  /** El contenido de la sección (la estela aparece detrás). */
  children: ReactNode;
  /** Píxeles que debe recorrer el dedo o el cursor entre una foto y la siguiente. */
  threshold?: number;
  level?: MotionLevel;
  className?: string;
}

/**
 * Estela de fotos que sigue al dedo o al cursor sobre una sección.
 *
 * Recicla un pool fijo de 12 `<img>` (6 en `suave`): cada foto aparece donde
 * está el puntero, crece un poco y se desvanece. Solo `transform` y `opacity`.
 * Las fotos son adorno (`aria-hidden`) y no se descargan hasta que se usan.
 * En `minimo` no existe: solo se pinta el contenido.
 */
export function ImageTrail({
  images,
  children,
  threshold = 90,
  level: levelProp,
  className,
}: ImageTrailProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLDivElement>(null);
  const size = images.length > 0 ? trailPoolSize(level) : 0;

  useMotion(
    rootRef,
    size > 0,
    ({ gsap, root }) => {
      const pool = Array.from(root.querySelectorAll<HTMLImageElement>('.mk-trail-img'));
      if (pool.length === 0) return;
      let slot = -1;
      let photo = -1;
      let last: TrailPoint | undefined;
      const life = durationFor(level, 0.9);

      const onMove = (event: PointerEvent) => {
        const box = root.getBoundingClientRect();
        const point = { x: event.clientX - box.left, y: event.clientY - box.top };
        if (!shouldSpawn(last, point, threshold)) return;
        last = point;
        slot = nextSlot(slot, pool.length);
        photo = nextSlot(photo, images.length);
        const image = pool[slot];
        const src = images[photo];
        if (!image || !src) return;
        if (image.getAttribute('src') !== src) image.src = src;
        gsap.killTweensOf(image);
        gsap.set(image, { x: point.x, y: point.y, xPercent: -50, yPercent: -50 });
        gsap
          .timeline()
          .fromTo(
            image,
            { opacity: 0, scale: 0.6 },
            { opacity: 1, scale: 1, duration: life * 0.4, ease: GSAP_EASES.expo },
          )
          .to(
            image,
            { opacity: 0, scale: 0.85, duration: life * 0.6, ease: 'power2.in' },
            '+=0.25',
          );
      };
      root.addEventListener('pointermove', onMove, { passive: true });
      return () => {
        root.removeEventListener('pointermove', onMove);
        gsap.killTweensOf(pool);
      };
    },
    [images, threshold, level, size],
  );

  return (
    <div
      ref={rootRef}
      className={className ? `mk-trail ${className}` : 'mk-trail'}
      data-mk-level={level}
    >
      {size > 0 ? (
        <div className="mk-trail-pool" aria-hidden="true">
          {Array.from({ length: size }, (_, index) => (
            // eslint-disable-next-line @next/next/no-img-element -- las piezas no dependen del optimizador de imágenes
            <img key={index} className="mk-trail-img" alt="" decoding="async" draggable={false} />
          ))}
        </div>
      ) : null}
      <div className="mk-trail-content">{children}</div>
    </div>
  );
}

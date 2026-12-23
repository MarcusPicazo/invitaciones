'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { loadKitGsap } from './clock';
import { durationFor, gsapEase } from './easings';
import { createTrail, shouldSpawn, spawn, TRAIL_POOL } from './imageTrail.logic';
import { allows, type MotionLevel } from './levels';
import { useMotionLevel } from './MotionLevel';

import './ImageTrail.css';

/**
 * ImageTrail · estela de fotos que sigue al dedo o al cursor sobre una zona.
 *
 * Cómo se usa desde una colección: envuelve la sección (la historia, el álbum)
 * y pásale las fotos. Cada `threshold` píxeles recorridos aparece la siguiente
 * foto donde está el puntero y se desvanece. Un toque también suelta una.
 *
 * ```tsx
 * <ImageTrail images={story.map((photo) => ({ src: photo.src }))}>
 *   <h2>{t('story.title')}</h2>
 *   <p>…</p>
 * </ImageTrail>
 * ```
 *
 * Solo existe en `cine`. En `suave` y `minimo` pinta únicamente `children`, sin
 * escuchas ni imágenes: la colección debe mostrar las fotos de otra forma (una
 * galería normal). La estela es decorativa (`aria-hidden`); si las fotos
 * importan, también deben estar en el contenido.
 *
 * Las fotos se piden solo cuando la zona se acerca a la pantalla. Usa miniaturas
 * (unos 400 px de ancho): se ven pequeñas.
 */
export interface TrailImage {
  src: string;
  /** Reservado: la estela es decorativa y no se anuncia. */
  alt?: string;
}

export interface ImageTrailProps {
  images: readonly TrailImage[];
  /** El contenido de la zona. */
  children: ReactNode;
  /** Píxeles que debe recorrer el puntero entre una foto y la siguiente. */
  threshold?: number;
  /** Pinta las fotos encima del contenido en lugar de detrás. */
  over?: boolean;
  className?: string;
  /** Fuerza el nivel en lugar de leerlo del contexto. */
  level?: MotionLevel;
}

const POOL = Array.from({ length: TRAIL_POOL }, (_, slot) => slot);

export function ImageTrail({
  images,
  children,
  threshold = 90,
  over = false,
  className,
  level: forcedLevel,
}: ImageTrailProps) {
  const contextLevel = useMotionLevel();
  const level = forcedLevel ?? contextLevel;
  const active = allows.pointerFx(level) && images.length > 0;
  const zoneRef = useRef<HTMLDivElement>(null);
  const sources = images.map((image) => image.src).join('\n');

  useEffect(() => {
    const zone = zoneRef.current;
    if (!active || !zone) return;
    const list = sources.split('\n');
    const pool = Array.from(
      zone.querySelectorAll<HTMLImageElement>(':scope > .mk-trail__layer > img'),
    );
    if (pool.length === 0) return;

    const state = createTrail();
    let cancelled = false;
    let tools: Awaited<ReturnType<typeof loadKitGsap>> | undefined;
    let context: { add: (work: () => void) => void; revert: () => void } | undefined;

    void loadKitGsap().then((loaded) => {
      if (cancelled) return;
      tools = loaded;
      context = loaded.gsap.context(() => {}, zone);
    });

    // Carga diferida: las fotos se piden cuando la zona está por entrar a la pantalla.
    const warm: HTMLImageElement[] = [];
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watcher.disconnect();
        for (const src of list) {
          const image = new Image();
          image.decoding = 'async';
          image.src = src;
          warm.push(image);
        }
      },
      { rootMargin: '50% 0px' },
    );
    watcher.observe(zone);

    const drop = (clientX: number, clientY: number) => {
      if (!tools || !context) return;
      const { gsap } = tools;
      const box = zone.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      const next = spawn(state, clientX, clientY, list.length, pool.length);
      const element = pool[next.slot];
      const src = list[next.image];
      if (!element || !src) return;
      if (element.getAttribute('src') !== src) element.src = src;
      context.add(() => {
        gsap.killTweensOf(element);
        gsap.set(element, {
          x,
          y,
          xPercent: -50,
          yPercent: -50,
          rotation: next.tilt,
          scale: 0.6,
          opacity: 0,
          zIndex: next.order,
        });
        gsap.to(element, {
          scale: 1,
          opacity: 1,
          duration: durationFor(level, 0.5),
          ease: gsapEase('expo'),
        });
        gsap.to(element, {
          y: y + 28,
          scale: 0.92,
          opacity: 0,
          duration: durationFor(level, 0.6),
          delay: 0.65,
          ease: gsapEase('quint'),
        });
      });
    };

    const onMove = (event: PointerEvent) => {
      if (shouldSpawn(state, event.clientX, event.clientY, threshold)) {
        drop(event.clientX, event.clientY);
      }
    };
    const onDown = (event: PointerEvent) => drop(event.clientX, event.clientY);
    const onLeave = () => {
      state.started = false;
    };

    const listening = { passive: true } as const;
    zone.addEventListener('pointermove', onMove, listening);
    zone.addEventListener('pointerdown', onDown, listening);
    zone.addEventListener('pointerleave', onLeave, listening);
    zone.addEventListener('pointercancel', onLeave, listening);

    return () => {
      cancelled = true;
      watcher.disconnect();
      warm.length = 0;
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerdown', onDown);
      zone.removeEventListener('pointerleave', onLeave);
      zone.removeEventListener('pointercancel', onLeave);
      context?.revert();
    };
  }, [active, sources, threshold, level]);

  return (
    <div
      ref={zoneRef}
      className={className ? `mk-trail ${className}` : 'mk-trail'}
      data-active={active}
      data-over={over}
    >
      {active ? (
        <div className="mk-trail__layer" aria-hidden="true">
          {POOL.map((slot) => (
            // eslint-disable-next-line @next/next/no-img-element -- las piezas no dependen de Next
            <img key={slot} className="mk-trail__img" alt="" decoding="async" draggable={false} />
          ))}
        </div>
      ) : null}
      <div className="mk-trail__content">{children}</div>
    </div>
  );
}

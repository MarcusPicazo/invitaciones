'use client';

import { useEffect, useRef } from 'react';

import { loadKitGsap } from './clock';
import {
  fitRect,
  frameForProgress,
  frameStride,
  nearestLoaded,
  preloadOrder,
} from './frameSequence.logic';
import { dprCap, type MotionLevel } from './levels';
import { parseAspect } from './mediaFrame.logic';
import { useMotionLevel } from './MotionLevel';

import './FrameSequence.css';

/**
 * FrameSequence · secuencia de cuadros (WebP, JPG o PNG) que avanza con el scroll.
 *
 * Cómo se usa desde una colección: exporta la ilustración como cuadros
 * numerados y pásale cómo se llama cada uno. El primer cuadro va también como
 * `poster`: es un `<img>` real, así que se ve desde el primer pintado.
 *
 * ```tsx
 * <FrameSequence
 *   frames={(index) => `/collections/petalos/flor-${String(index).padStart(3, '0')}.webp`}
 *   count={48}
 *   poster="/collections/petalos/flor-000.webp"
 *   alt={t('hero.flowerAlt')}
 *   aspect="4:5"
 * />
 * ```
 *
 * Por defecto avanza mientras el elemento cruza la pantalla; con `pin` se queda
 * fijo (a pantalla completa) durante el tramo `end`. Los cuadros se piden por
 * rangos al acercarse a la pantalla, y si el exacto aún no llega se pinta el
 * cargado más cercano.
 *
 * Niveles: `cine` usa todos los cuadros; `suave`, uno de cada dos; `minimo` y
 * el modo ligero muestran solo el póster (o el último cuadro con
 * `staticFrame="end"`), sin lienzo ni GSAP.
 *
 * `frames` puede cambiar de identidad en cada render sin costo; si cambian las
 * imágenes mismas (otra paleta), dale otra `key` al componente.
 */
export interface FrameSequenceProps {
  /** Dirección de cada cuadro: una función del índice o la lista completa. */
  frames: ((index: number) => string) | readonly string[];
  count: number;
  /** Inicio y fin del tramo, en la sintaxis de ScrollTrigger (`"top bottom"`, `"+=150%"`). */
  start?: string;
  end?: string;
  /** Fija el escenario a pantalla completa mientras dura el tramo. */
  pin?: boolean;
  /** Primer cuadro como imagen real. Si falta, se usa el cuadro 0. */
  poster?: string;
  alt: string;
  /** Proporción del marco (sin `pin`): `"16:9"`, `"4:5"`… */
  aspect?: string;
  fit?: 'cover' | 'contain';
  /** Qué se ve cuando no hay animación: el principio o el final de la secuencia. */
  staticFrame?: 'start' | 'end';
  /** La imagen es lo primero que se ve: se pide con prioridad. */
  priority?: boolean;
  /** Modo ligero de la pieza: solo el póster. */
  lite?: boolean;
  className?: string;
  /** Fuerza el nivel en lugar de leerlo del contexto. */
  level?: MotionLevel;
}

/** Cuadros que se descargan a la vez. */
const PARALLEL = 4;

const frameUrl = (frames: FrameSequenceProps['frames'], index: number): string =>
  (typeof frames === 'function' ? frames(index) : frames[index]) ?? '';

export function FrameSequence({
  frames,
  count,
  start,
  end,
  pin = false,
  poster,
  alt,
  aspect = '16:9',
  fit = 'cover',
  staticFrame = 'start',
  priority = false,
  lite = false,
  className,
  level: forcedLevel,
}: FrameSequenceProps) {
  const contextLevel = useMotionLevel();
  const level = forcedLevel ?? contextLevel;
  const total = Math.max(0, Math.floor(count));
  const animated = level !== 'minimo' && !lite && total > 1;

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef(frames);
  useEffect(() => {
    framesRef.current = frames;
  });

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!animated || !root || !stage || !canvas || !context) return;

    const stride = frameStride(level);
    const dpr = dprCap(level, window.devicePixelRatio || 1);
    const images: (HTMLImageElement | undefined)[] = Array.from({ length: total });
    const loaded = new Uint8Array(total);
    let wanted = 0;
    let drawn = -1;
    let cancelled = false;

    const draw = (force = false) => {
      const index = nearestLoaded(loaded, wanted);
      const image = index < 0 ? undefined : images[index];
      if (!image || (index === drawn && !force)) return;
      const box = fitRect(
        image.naturalWidth,
        image.naturalHeight,
        canvas.width,
        canvas.height,
        fit,
      );
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, box.x, box.y, box.width, box.height);
      if (drawn < 0) root.dataset.mkLive = 'true';
      drawn = index;
    };

    const resizer = new ResizeObserver((entries) => {
      const box = entries[entries.length - 1]?.contentRect;
      if (!box || box.width < 1 || box.height < 1) return;
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      draw(true);
    });
    resizer.observe(canvas);

    // Precarga por rangos: el inicial, una pasada gruesa y luego el resto.
    const queue = preloadOrder(total, Math.max(2, Math.round(total / 8)), stride);
    const pump = () => {
      const index = queue.shift();
      if (cancelled || index === undefined) return;
      const image = new Image();
      image.decoding = 'async';
      const settle = (ok: boolean) => {
        if (cancelled) return;
        if (ok) {
          images[index] = image;
          loaded[index] = 1;
          // Solo se repinta si este cuadro queda más cerca del pedido que el pintado.
          if (drawn < 0 || Math.abs(index - wanted) < Math.abs(drawn - wanted)) draw();
        }
        pump();
      };
      image.onload = () => {
        // Decodificar antes de usarlo evita el tirón al pintarlo por primera vez.
        void image.decode().then(
          () => settle(true),
          () => settle(true),
        );
      };
      image.onerror = () => settle(false);
      image.src = frameUrl(framesRef.current, index);
    };
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watcher.disconnect();
        for (let lane = 0; lane < PARALLEL; lane += 1) pump();
      },
      { rootMargin: '100% 0px' },
    );
    watcher.observe(root);

    let gsapContext: { revert: () => void } | undefined;
    void loadKitGsap().then(({ gsap }) => {
      if (cancelled) return;
      gsapContext = gsap.context(() => {
        const playhead = { progress: 0 };
        gsap.to(playhead, {
          progress: 1,
          ease: 'none',
          onUpdate: () => {
            wanted = frameForProgress(playhead.progress, total, stride);
            draw();
          },
          scrollTrigger: {
            trigger: root,
            start: start ?? (pin ? 'top top' : 'top bottom'),
            end: end ?? (pin ? '+=150%' : 'bottom top'),
            pin: pin ? stage : false,
            // Un poco de inercia en `cine` disimula el paso entre cuadros.
            scrub: level === 'cine' ? 0.35 : true,
            invalidateOnRefresh: true,
          },
        });
      }, root);
    });

    return () => {
      cancelled = true;
      queue.length = 0;
      watcher.disconnect();
      resizer.disconnect();
      gsapContext?.revert();
      for (const image of images) {
        if (!image) continue;
        image.onload = null;
        image.onerror = null;
      }
      images.length = 0;
      delete root.dataset.mkLive;
    };
  }, [animated, level, total, start, end, pin, fit]);

  const first = poster ?? frameUrl(frames, 0);
  const still = !animated && staticFrame === 'end' ? frameUrl(frames, total - 1) || first : first;
  const ratio = pin ? null : (parseAspect(aspect) ?? parseAspect('16:9'));

  return (
    <div
      ref={rootRef}
      className={className ? `mk-frames ${className}` : 'mk-frames'}
      data-pin={pin}
      data-fit={fit}
      data-animated={animated}
      style={ratio ? { aspectRatio: ratio.css } : undefined}
    >
      <div ref={stageRef} className="mk-frames__stage">
        {/* eslint-disable-next-line @next/next/no-img-element -- las piezas no dependen de Next */}
        <img
          className="mk-frames__poster"
          src={still}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
        />
        {animated ? (
          <canvas ref={canvasRef} className="mk-frames__canvas" aria-hidden="true" />
        ) : null}
      </div>
    </div>
  );
}

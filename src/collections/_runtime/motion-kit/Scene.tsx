'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { loadKitGsap } from './clock';
import { cx, stickyWorks, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import { layerDepth, progressValue, sceneLength } from './scene.logic';

import './Scene.css';

/**
 * `Scene` · sección fijada con scrub y capas en profundidad.
 *
 * ```tsx
 * <Scene length={2} onProgress={(p) => …}>
 *   <SceneLayer depth={0} backdrop decorative><img … /></SceneLayer>
 *   <SceneLayer depth={0.4}><h2>…</h2></SceneLayer>
 *   <SceneLayer depth={1} decorative><Foliage /></SceneLayer>
 * </Scene>
 * ```
 *
 * - `length`: pantallas de scroll que la escena pasa fijada.
 * - El avance (0 → 1) queda en la variable CSS `--mk-progress` de `.mk-scene`
 *   (la heredan las capas: `opacity: calc(var(--mk-progress) * 3)`) y llega por
 *   `onProgress`.
 * - `SceneLayer depth`: 0 es el fondo (quieto) y 1 el primer plano (el que más
 *   se mueve). El recorrido y el zoom se ajustan con `--mk-scene-travel` y
 *   `--mk-scene-zoom`. `backdrop` marca una capa de fondo; `decorative` la
 *   esconde de los lectores de pantalla.
 * - Solo se fija en `cine`. En `suave` y `minimo` (y si el sistema pide menos
 *   movimiento) las capas quedan apiladas como contenido normal, `--mk-progress`
 *   vale 1 y `onProgress` no se llama.
 * - Se fija con `position: sticky` (sin tirones en celulares); si un antepasado
 *   lo impide (`overflow: hidden`), lo fija ScrollTrigger.
 */

export interface SceneProps {
  /** Pantallas de scroll que dura fijada (0.5–8). Por defecto, 2. */
  length?: number;
  /** Suavizado del scrub en segundos; `true` lo ata directo al scroll. */
  scrub?: number | boolean;
  onProgress?: (progress: number) => void;
  as?: 'section' | 'div' | 'article' | 'header';
  id?: string;
  /** Nombre accesible de la sección. */
  label?: string;
  level?: MotionLevel;
  className?: string;
  children: ReactNode;
}

export function Scene({
  length,
  scrub = 0.4,
  onProgress,
  as = 'section',
  id,
  label,
  level: forcedLevel,
  className,
  children,
}: SceneProps) {
  const level = useLevel(forcedLevel);
  const pinned = allows.depth(level);
  const screens = sceneLength(length);
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useLatest(onProgress);
  const Tag = as as 'section';

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage || !pinned) return;

    let cancelled = false;
    let context: { revert: () => void } | undefined;

    void loadKitGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const sticky = stickyWorks(stage);
      root.dataset.pin = sticky ? 'sticky' : 'fixed';
      let last = '';
      const write = (progress: number) => {
        const value = progressValue(progress);
        if (value === last) return;
        last = value;
        root.style.setProperty('--mk-progress', value);
        onProgressRef.current?.(Number(value));
      };
      context = gsap.context(() => {
        const proxy = { value: 0 };
        gsap.to(proxy, {
          value: 1,
          ease: 'none',
          onUpdate: () => write(proxy.value),
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub,
            // El alto ya lo reserva el CSS: si hay que fijar con ScrollTrigger, sin espaciador.
            pin: sticky ? false : stage,
            pinSpacing: false,
          },
        });
      }, root);
      // Fuentes e imágenes pueden mover las posiciones al terminar de cargar.
      void document.fonts?.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      context?.revert();
      root.style.removeProperty('--mk-progress');
      delete root.dataset.pin;
    };
  }, [pinned, scrub, screens, onProgressRef]);

  return (
    <Tag
      ref={rootRef}
      id={id}
      className={cx('mk-scene', className)}
      aria-label={label}
      data-level={level}
      data-pinned={pinned ? '' : undefined}
      style={{ '--mk-scene-length': screens } as CSSProperties}
    >
      <div ref={stageRef} className="mk-scene__stage">
        {children}
      </div>
    </Tag>
  );
}

export interface SceneLayerProps {
  /** 0 = fondo (quieto) … 1 = primer plano (el que más se mueve). */
  depth?: number;
  /** Capa de fondo: sigue detrás del contenido cuando la escena no se fija. */
  backdrop?: boolean;
  /** Adorno: no existe para los lectores de pantalla. */
  decorative?: boolean;
  className?: string;
  children?: ReactNode;
}

/** Capa de una `Scene`. Su `depth` decide cuánto se desplaza con el avance. */
export function SceneLayer({ depth, backdrop, decorative, className, children }: SceneLayerProps) {
  return (
    <div
      className={cx('mk-scene__layer', className)}
      aria-hidden={decorative ? true : undefined}
      data-backdrop={backdrop ? '' : undefined}
      style={{ '--mk-depth': layerDepth(depth) } as CSSProperties}
    >
      {children}
    </div>
  );
}

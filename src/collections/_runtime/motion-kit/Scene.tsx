'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';
import { useMotion } from '../motion';

import { useLevel } from './MotionLevel';
import { layerTransform, sceneOptionsFor } from './scene.logic';

import './motion-kit.css';

interface SceneProps {
  /** Capas (`<SceneLayer>`) y lo que la colección quiera poner encima. */
  children: ReactNode;
  /** Largo del tramo de scroll en alturas de pantalla. Por defecto 2.5. */
  length?: number;
  /** Píxeles que recorre la capa de profundidad 1. Por defecto 160. */
  travel?: number;
  /** Acercamiento de cámara al final (0 = ninguno). Por defecto 0.2. */
  dolly?: number;
  /** Recibe el avance de 0 a 1 en cada cambio de scroll. */
  onProgress?: (progress: number) => void;
  level?: MotionLevel;
  className?: string;
}

/**
 * Sección fijada con scrub: mientras el invitado baja, la sección se queda
 * quieta y sus capas se mueven según su profundidad.
 *
 * El fijado es `position: sticky` (CSS), así que funciona antes de que cargue
 * JavaScript; GSAP solo mueve las capas. El avance queda también en la variable
 * CSS `--mk-progress` para que la colección anime lo suyo.
 *
 * En `minimo` no se fija ni se mueve nada: es una sección normal.
 */
export function Scene({
  children,
  length = 2.5,
  travel = 160,
  dolly = 0.2,
  onProgress,
  level: levelProp,
  className,
}: SceneProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLElement>(null);
  const onProgressRef = useRef(onProgress);
  useEffect(() => {
    onProgressRef.current = onProgress;
  });

  useMotion(
    rootRef,
    level !== 'minimo',
    ({ gsap, ScrollTrigger, root }) => {
      const options = sceneOptionsFor(level, { travel, dolly });
      const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-mk-depth]')).map(
        (element) => ({ element, depth: Number(element.dataset.mkDepth) || 0 }),
      );
      const apply = (progress: number) => {
        root.style.setProperty('--mk-progress', progress.toFixed(4));
        for (const { element, depth } of layers) {
          gsap.set(element, layerTransform(depth, progress, options));
        }
        onProgressRef.current?.(progress);
      };
      apply(0);
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: level === 'cine' ? 0.6 : true,
        onUpdate: (self) => apply(self.progress),
      });
      return () => root.style.removeProperty('--mk-progress');
    },
    [level, travel, dolly, length],
  );

  return (
    <section
      ref={rootRef}
      className={className ? `mk-scene ${className}` : 'mk-scene'}
      data-mk-level={level}
      style={{ '--mk-scene-length': length } as CSSProperties}
    >
      <div className="mk-scene-pin">{children}</div>
    </section>
  );
}

interface SceneLayerProps {
  /** 0 = fondo (quieto) … 1 = primer plano (el que más se mueve). */
  depth: number;
  children?: ReactNode;
  /** Las capas de puro adorno se esconden a los lectores de pantalla. */
  decorative?: boolean;
  className?: string;
}

/** Una capa de la escena. El orden en el código es el orden de apilado. */
export function SceneLayer({ depth, children, decorative = false, className }: SceneLayerProps) {
  return (
    <div
      className={className ? `mk-scene-layer ${className}` : 'mk-scene-layer'}
      data-mk-depth={depth}
      aria-hidden={decorative ? 'true' : undefined}
    >
      {children}
    </div>
  );
}

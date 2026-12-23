'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import {
  createSwarm,
  fitBox,
  monogramBudget,
  sampleTargets,
  speedAlpha,
  stepSwarm,
} from './particle-monogram.logic';
import { onTick, whileVisible } from './clock';
import { detectMobile, pixelRatioFor } from './level';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

interface ParticleMonogramProps {
  /**
   * El monograma o los nombres "de verdad" (texto o SVG). Es lo que se ve sin
   * JavaScript y en `minimo`, y lo que leen los lectores de pantalla.
   */
  children: ReactNode;
  /** Texto que forman las partículas, p. ej. "A & M". */
  text?: string;
  /** Fuente CSS para rasterizar el texto. Por defecto, la del contenedor. */
  font?: string;
  /** En lugar de texto: el `d` de un path SVG… */
  path?: string;
  /** …y el tamaño de su `viewBox` (por defecto 100 × 100). */
  pathSize?: { width: number; height: number };
  /** `false` dispersa las partículas; `true` (por defecto) forma el dibujo. */
  formed?: boolean;
  /** Color de los puntos. Por defecto, el color del texto. */
  color?: string;
  /** Tamaño de cada punto en px. Por defecto 1.6. */
  pointSize?: number;
  level?: MotionLevel;
  className?: string;
}

/**
 * Partículas que se juntan para formar el monograma o los nombres, con más
 * brillo cuanto más rápido van, y que se apartan del dedo.
 *
 * Canvas 2D con destinos tomados de un texto o un path rasterizado: hasta
 * 3 000 puntos en móvil. Si el lienzo no está disponible, o en `minimo`, se ve
 * el contenido normal (`children`).
 */
export function ParticleMonogram({
  children,
  text,
  font,
  path,
  pathSize,
  formed = true,
  color,
  pointSize = 1.6,
  level: levelProp,
  className,
}: ParticleMonogramProps) {
  const level = useLevel(levelProp);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const formedRef = useRef(formed);
  const wakeRef = useRef<() => void>(() => {});
  const pathWidth = pathSize?.width ?? 100;
  const pathHeight = pathSize?.height ?? 100;

  useEffect(() => {
    formedRef.current = formed;
    wakeRef.current();
  }, [formed]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!root || !canvas || !context || level === 'minimo' || (!text && !path)) return;

    const setup = (): (() => void) | undefined => {
      const box = root.getBoundingClientRect();
      const width = Math.round(box.width);
      const height = Math.round(box.height);
      if (width === 0 || height === 0) return;

      // 1. Pinta el texto o el path en un lienzo fuera de pantalla y toma sus píxeles.
      const scratch = document.createElement('canvas');
      scratch.width = width;
      scratch.height = height;
      const ink = scratch.getContext('2d', { willReadFrequently: true });
      if (!ink) return;
      ink.fillStyle = '#000';
      if (path) {
        const fit = fitBox({ width: pathWidth, height: pathHeight }, { width, height });
        ink.translate(fit.x, fit.y);
        ink.scale(fit.scale, fit.scale);
        ink.fill(new Path2D(path));
      } else if (text) {
        const style = getComputedStyle(root);
        const family = font ?? `${style.fontStyle} ${style.fontWeight} 100px ${style.fontFamily}`;
        ink.font = family;
        const measured = ink.measureText(text);
        const fit = fitBox({ width: measured.width, height: 100 }, { width, height });
        ink.font = family.replace(/\d+(\.\d+)?px/, `${Math.max(8, 100 * fit.scale)}px`);
        ink.textAlign = 'center';
        ink.textBaseline = 'middle';
        ink.fillText(text, width / 2, height / 2);
      }
      const mobile = detectMobile();
      const targets = sampleTargets(
        ink.getImageData(0, 0, width, height).data,
        width,
        height,
        monogramBudget(level, mobile),
      );
      if (targets.length === 0) return;

      // 2. Lienzo visible.
      const ratio = pixelRatioFor(level, window.devicePixelRatio);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const swarm = createSwarm(targets, { width, height }, Math.random);
      const ink2 = color ?? getComputedStyle(root).color;
      let pointer: { x: number; y: number } | null = null;
      let awake = true;
      let live = false;

      const frame = (_time: number, deltaMs: number) => {
        if (!awake) return;
        const fastest = stepSwarm(swarm, deltaMs, { formed: formedRef.current, pointer });
        context.clearRect(0, 0, width, height);
        context.fillStyle = ink2;
        const { position, velocity } = swarm;
        for (let index = 0; index < swarm.count; index += 1) {
          const ix = index * 2;
          const speed = Math.hypot(velocity[ix] ?? 0, velocity[ix + 1] ?? 0);
          context.globalAlpha = speedAlpha(speed);
          context.fillRect(position[ix] ?? 0, position[ix + 1] ?? 0, pointSize, pointSize);
        }
        context.globalAlpha = 1;
        // El texto normal solo se esconde cuando las partículas ya se ven.
        if (!live) {
          live = true;
          root.setAttribute('data-live', '');
        }
        // Ya quieto y sin dedo cerca: deja de pintar hasta que algo cambie.
        if (fastest < 0.5 && !pointer) awake = false;
      };
      wakeRef.current = () => {
        awake = true;
      };

      const onPointer = (event: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        awake = true;
      };
      const clearPointer = () => {
        pointer = null;
        awake = true;
      };
      root.addEventListener('pointermove', onPointer, { passive: true });
      root.addEventListener('pointerdown', onPointer, { passive: true });
      root.addEventListener('pointerleave', clearPointer);
      root.addEventListener('pointerup', clearPointer);
      root.addEventListener('pointercancel', clearPointer);

      let stopClock: (() => void) | undefined;
      const stopWatching = whileVisible(root, (visible) => {
        stopClock?.();
        stopClock = visible ? onTick(frame) : undefined;
      });

      return () => {
        stopWatching();
        stopClock?.();
        wakeRef.current = () => {};
        root.removeAttribute('data-live');
        root.removeEventListener('pointermove', onPointer);
        root.removeEventListener('pointerdown', onPointer);
        root.removeEventListener('pointerleave', clearPointer);
        root.removeEventListener('pointerup', clearPointer);
        root.removeEventListener('pointercancel', clearPointer);
      };
    };

    // El texto se rasteriza con la fuente de la colección: hay que esperar a que cargue.
    let cancelled = false;
    let dispose: (() => void) | undefined;
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!cancelled) dispose = setup();
    });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [text, font, path, pathWidth, pathHeight, color, pointSize, level]);

  return (
    <div
      ref={rootRef}
      className={className ? `mk-monogram ${className}` : 'mk-monogram'}
      data-mk-level={level}
    >
      <div className="mk-monogram-art">{children}</div>
      {level === 'minimo' ? null : (
        <canvas ref={canvasRef} className="mk-monogram-canvas" aria-hidden="true" />
      )}
    </div>
  );
}

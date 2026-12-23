'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from 'react';

import { loadKitGsap, onTick } from './clock';
import {
  bandCount,
  bandScale,
  contentOpacity,
  diagonalClip,
  irisClip,
  maskClip,
  type CurtainMask,
  type CurtainStage,
  type CurtainVariant,
  type Point,
  type Size,
} from './curtain.logic';
import { clamp, durationFor, ease, FADE_DURATION } from './easings';
import { cx, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';

import './Curtain.css';

/**
 * `Curtain` · transición entre secciones o piezas.
 *
 * Una cortina tapa la pantalla, la colección cambia lo que haya que cambiar y
 * la cortina se retira. Variantes: `bands` (N bandas escalonadas), `iris`
 * (círculo), `diagonal` (barrido inclinado) y `mask` (forma de la colección:
 * pétalo, arco, ola…). Solo anima `clip-path`, `transform` y `opacity`.
 *
 * ```tsx
 * const curtain = useCurtain();
 * <Curtain ref={curtain.ref} variant="mask" mask={{ kind: 'shape', points: petalPoints() }} />
 * <button onClick={() => curtain.play(() => setChapter(2))}>…</button>
 * ```
 *
 * - `play(onCovered)` devuelve una promesa que se cumple al terminar de
 *   destapar. `onCovered` corre con la pantalla tapada y puede ser asíncrona
 *   (se espera). Si se llama dos veces, la segunda espera a la primera.
 * - `children`: contenido centrado que se ve mientras está tapado (monograma).
 * - `minimo`: un fundido del color, sin GSAP ni reloj.
 * - `contained`: ocupa a su antepasado posicionado en vez de la ventana.
 * - `withViewTransition(update)`: usa la View Transitions API si existe y, si
 *   no, ejecuta `update` directo. Para cambios de estado de React, envuelve el
 *   `setState` en `flushSync` dentro de `update`.
 */

export type { CurtainMask, CurtainVariant } from './curtain.logic';
export { archPoints, petalPoints, waveProfile } from './curtain.logic';

export interface CurtainHandle {
  /** Tapa → llama a `onCovered` (y la espera) → destapa. */
  play: (onCovered?: () => void | Promise<void>) => Promise<void>;
}

export interface CurtainProps {
  variant?: CurtainVariant;
  /** Color de la cortina. Por defecto, `--mk-curtain-color` o `--mk-ink`. */
  color?: string;
  /** Número de bandas de la variante `bands` (2–12). */
  bands?: number;
  /** Punto de origen de `iris` y de las máscaras con forma, de 0 a 1. Por defecto, el centro. */
  origin?: Point;
  /** Forma de la variante `mask`. */
  mask?: CurtainMask;
  /** Segundos de cada mitad (tapar, destapar) en `cine`. */
  duration?: number;
  contained?: boolean;
  level?: MotionLevel;
  className?: string;
  /** Contenido que se ve con la pantalla tapada (monograma). */
  children?: ReactNode;
  ref?: Ref<CurtainHandle>;
}

const DEFAULT_SECONDS = 0.85;
const CENTER: Point = [0.5, 0.5];

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** Avanza de 0 a 1 en `seconds` con el reloj de la casa. Se puede cortar. */
function runStage(seconds: number, frame: (progress: number) => void) {
  let cancel = () => {};
  const done = new Promise<void>((resolve) => {
    let elapsed = 0;
    let finished = false;
    const end = () => {
      if (finished) return;
      finished = true;
      stop();
      window.clearTimeout(deadline);
      frame(1);
      resolve();
    };
    const stop = onTick((_time, deltaMs) => {
      elapsed += Math.min(deltaMs, 100);
      const progress = clamp(elapsed / (seconds * 1000));
      if (progress >= 1) end();
      else frame(progress);
    });
    // Si el reloj no llega (GSAP no cargó), la transición termina igual.
    const deadline = window.setTimeout(end, seconds * 1000 + 1500);
    cancel = end;
  });
  return { done, cancel };
}

export function Curtain({
  variant = 'bands',
  color,
  bands,
  origin = CENTER,
  mask,
  duration = DEFAULT_SECONDS,
  contained = false,
  level: forcedLevel,
  className,
  children,
  ref,
}: CurtainProps) {
  const level = useLevel(forcedLevel);
  const rootRef = useRef<HTMLDivElement>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const cancelRef = useRef<(() => void) | undefined>(undefined);
  const aliveRef = useRef(true);
  const count = bandCount(bands);
  const moves = allows.movement(level);
  const settings = useLatest({ variant, origin, mask, duration, level, count });

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      cancelRef.current?.();
    };
  }, []);

  // El reloj (GSAP) se pide de antemano para que la primera cortina no espere.
  useEffect(() => {
    if (moves) void loadKitGsap();
  }, [moves]);

  const runOnce = useCallback(
    async (onCovered?: () => void | Promise<void>) => {
      const root = rootRef.current;
      const current = settings.current;
      if (!root || !aliveRef.current) {
        await onCovered?.();
        return;
      }

      if (!allows.movement(current.level)) {
        // `minimo`: fundido por CSS, sin reloj.
        root.dataset.state = 'cover';
        await wait(FADE_DURATION * 1000 + 30);
        try {
          await onCovered?.();
        } finally {
          if (aliveRef.current) {
            root.dataset.state = 'uncover';
            await wait(FADE_DURATION * 1000 + 30);
            if (aliveRef.current) root.dataset.state = 'idle';
          }
        }
        return;
      }

      const rect = root.getBoundingClientRect();
      const size: Size = { width: rect.width, height: rect.height };
      const panel = root.querySelector<HTMLElement>('.mk-curtain__panel');
      const strips = Array.from(root.querySelectorAll<HTMLElement>('.mk-curtain__band'));
      const content = root.querySelector<HTMLElement>('.mk-curtain__content');
      const seconds = durationFor(current.level, current.duration);

      const paint = (stage: CurtainStage, progress: number) => {
        if (strips.length > 0) {
          strips.forEach((strip, index) => {
            strip.style.transformOrigin = stage === 'cover' ? '50% 100%' : '50% 0%';
            strip.style.transform = `scaleY(${bandScale(progress, stage, index, strips.length).toFixed(4)})`;
          });
        } else if (panel) {
          const eased = ease.riot(progress);
          panel.style.clipPath =
            current.variant === 'diagonal'
              ? diagonalClip(eased, stage)
              : current.variant === 'mask'
                ? maskClip(current.mask, eased, stage, size, current.origin)
                : irisClip(eased, stage, size, current.origin);
        }
        if (content) content.style.opacity = contentOpacity(progress, stage).toFixed(3);
      };

      const stageRun = async (stage: CurtainStage) => {
        const { done, cancel } = runStage(seconds, (progress) => paint(stage, progress));
        cancelRef.current = cancel;
        await done;
        cancelRef.current = undefined;
      };

      paint('cover', 0);
      root.dataset.state = 'cover';
      await stageRun('cover');
      try {
        await onCovered?.();
      } finally {
        if (aliveRef.current) {
          root.dataset.state = 'uncover';
          await stageRun('uncover');
        }
        // Vuelve al reposo sin estilos en línea.
        root.dataset.state = 'idle';
        if (panel) panel.style.clipPath = '';
        if (content) content.style.opacity = '';
        strips.forEach((strip) => {
          strip.style.transform = '';
          strip.style.transformOrigin = '';
        });
      }
    },
    [settings],
  );

  useImperativeHandle(
    ref,
    () => ({
      play: (onCovered) => {
        const run = queueRef.current.then(() => runOnce(onCovered));
        queueRef.current = run.catch(() => {});
        return run;
      },
    }),
    [runOnce],
  );

  const useBands = variant === 'bands' && moves;
  const style = color ? ({ '--mk-curtain-color': color } as CSSProperties) : undefined;

  return (
    <div
      ref={rootRef}
      className={cx('mk-curtain', className)}
      aria-hidden="true"
      data-level={level}
      data-variant={variant}
      data-state="idle"
      data-contained={contained ? '' : undefined}
      style={style}
    >
      {useBands ? (
        Array.from({ length: count }, (_, index) => (
          <span
            key={index}
            className="mk-curtain__band"
            style={{ '--mk-band': index, '--mk-bands': count } as CSSProperties}
          />
        ))
      ) : (
        <span className="mk-curtain__panel" />
      )}
      {children ? <div className="mk-curtain__content">{children}</div> : null}
    </div>
  );
}

/**
 * Cortina lista para usar desde un componente:
 * `const curtain = useCurtain(); <Curtain ref={curtain.ref} />; curtain.play(...)`.
 * Si la cortina no está montada, `play` ejecuta el cambio directo.
 */
export function useCurtain() {
  const ref = useRef<CurtainHandle>(null);
  const play = useCallback(async (onCovered?: () => void | Promise<void>) => {
    if (ref.current) await ref.current.play(onCovered);
    else await onCovered?.();
  }, []);
  return useMemo(() => ({ ref, play }), [play]);
}

/**
 * Ejecuta `update` dentro de una View Transition si el navegador la soporta;
 * si no, la ejecuta directo. La promesa se cumple cuando la transición acaba.
 */
export async function withViewTransition(update: () => void | Promise<void>): Promise<void> {
  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') {
    await update();
    return;
  }
  const transition = document.startViewTransition(() => update());
  // Un error de `update` sí se propaga; que la transición se salte, no.
  await transition.updateCallbackDone;
  await transition.finished.catch(() => {});
}

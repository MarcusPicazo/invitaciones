'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from 'react';
import { flushSync } from 'react-dom';

import type { MotionLevel } from '../../_contract/motion-level';

import { bandDelay, curtainTimings, type CurtainVariant } from './curtain.logic';
import { useLevel } from './MotionLevel';

import './motion-kit.css';

export interface CurtainHandle {
  /**
   * Cubre, corre `update` (el cambio de sección o de pieza) y descubre.
   * La promesa termina cuando la cortina ya se quitó.
   */
  run: (update?: () => void) => Promise<void>;
  /** Solo cubre (por ejemplo, antes de navegar a otra pieza). */
  cover: () => Promise<void>;
  /** Solo descubre (por ejemplo, al llegar). */
  reveal: () => Promise<void>;
}

type CurtainState = 'idle' | 'cover' | 'covered' | 'reveal';

interface CurtainProps {
  ref?: Ref<CurtainHandle>;
  variant?: CurtainVariant;
  level?: MotionLevel;
  /** Número de bandas (variante `bands`). */
  bands?: number;
  /** `d` del path SVG de la máscara (variante `shape`): ola, pétalo, arco… */
  shape?: string;
  /** `viewBox` del path. Por defecto `0 0 100 100`. */
  shapeViewBox?: string;
  /** Cuánto crece la forma para tapar la pantalla. Por defecto 40. */
  shapeScale?: number;
  /** Centro del iris o de la forma, de 0 a 1. Por defecto el centro. */
  origin?: { x: number; y: number };
  /** Usa View Transitions si el navegador la tiene (variantes `iris` y `diagonal`). */
  viewTransition?: boolean;
  /** Cubre solo a su contenedor en vez de toda la pantalla. */
  contained?: boolean;
  /** Empieza cubierta: llama `reveal()` al montar para descubrir. */
  initiallyCovered?: boolean;
  className?: string;
}

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { finished: Promise<void> };
};

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Cortina de transición entre secciones o piezas.
 *
 * Variantes: `bands` (bandas escalonadas), `iris` (círculo), `diagonal`
 * (barrido inclinado) y `shape` (una forma SVG de la colección que crece).
 * Usa View Transitions donde existe; si no, una capa con `clip-path` y
 * `transform`. En `minimo` es un fundido corto.
 */
export function Curtain({
  ref,
  variant = 'bands',
  level: levelProp,
  bands = 5,
  shape,
  shapeViewBox = '0 0 100 100',
  shapeScale = 40,
  origin = { x: 0.5, y: 0.5 },
  viewTransition = true,
  contained = false,
  initiallyCovered = false,
  className,
}: CurtainProps) {
  const level = useLevel(levelProp);
  const [state, setState] = useState<CurtainState>(initiallyCovered ? 'covered' : 'idle');
  const busy = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const timings = curtainTimings(level, variant, bands);

  const set = useCallback((next: CurtainState) => {
    if (mounted.current) setState(next);
  }, []);

  const cover = useCallback(async () => {
    set('cover');
    await wait(timings.cover);
    set('covered');
  }, [set, timings.cover]);

  const reveal = useCallback(async () => {
    set('reveal');
    await wait(timings.reveal);
    set('idle');
  }, [set, timings.reveal]);

  const run = useCallback(
    async (update?: () => void) => {
      if (busy.current) {
        update?.();
        return;
      }
      busy.current = true;
      try {
        const doc = document as TransitionDocument;
        const native =
          viewTransition &&
          !contained &&
          level !== 'minimo' &&
          (variant === 'iris' || variant === 'diagonal') &&
          typeof doc.startViewTransition === 'function';

        if (native && doc.startViewTransition) {
          const html = document.documentElement;
          html.setAttribute('data-mk-curtain', variant);
          html.style.setProperty('--mk-curtain-ms', `${timings.step}ms`);
          html.style.setProperty('--mk-curtain-x', `${origin.x * 100}%`);
          html.style.setProperty('--mk-curtain-y', `${origin.y * 100}%`);
          try {
            // `flushSync`: el navegador necesita el DOM nuevo dentro de este callback.
            await doc.startViewTransition(() => flushSync(() => update?.())).finished;
          } finally {
            html.removeAttribute('data-mk-curtain');
            html.style.removeProperty('--mk-curtain-ms');
            html.style.removeProperty('--mk-curtain-x');
            html.style.removeProperty('--mk-curtain-y');
          }
          return;
        }

        await cover();
        update?.();
        await reveal();
      } finally {
        busy.current = false;
      }
    },
    [contained, cover, level, origin.x, origin.y, reveal, timings.step, variant, viewTransition],
  );

  useImperativeHandle(ref, () => ({ run, cover, reveal }), [run, cover, reveal]);

  const style = {
    '--mk-curtain-ms': `${timings.step}ms`,
    '--mk-curtain-x': `${origin.x * 100}%`,
    '--mk-curtain-y': `${origin.y * 100}%`,
    '--mk-curtain-scale': shapeScale,
  } as CSSProperties;

  return (
    <div
      className={className ? `mk-curtain ${className}` : 'mk-curtain'}
      aria-hidden="true"
      data-mk-level={level}
      data-variant={variant}
      data-state={state}
      data-contained={contained ? '' : undefined}
      style={style}
    >
      {variant === 'bands'
        ? Array.from({ length: bands }, (_, index) => (
            <span
              key={index}
              className="mk-curtain-band"
              style={
                {
                  '--mk-band-delay': `${bandDelay(index, bands, timings.stagger)}ms`,
                } as CSSProperties
              }
            />
          ))
        : null}
      {variant === 'shape' && shape ? (
        <svg
          className="mk-curtain-shape"
          viewBox={shapeViewBox}
          preserveAspectRatio="xMidYMid slice"
          focusable="false"
        >
          <path d={shape} />
        </svg>
      ) : null}
    </div>
  );
}

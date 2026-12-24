'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';

import { cx, stickyWorks, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import { cleanMarks, PINNED_MIN_HEIGHT, pinnedLength, snapPoints } from './pinned.logic';
import { watchScroll } from './scroll';
import { progressText, smoothToward, stepAt, stickyProgress } from './scroll.logic';

import './Pinned.css';

/**
 * `Pinned` · una escena dueña de su tramo de scroll.
 *
 * Fija su contenido durante `length` pantallas con `position: sticky` (solo
 * CSS) y expone el avance 0 → 1 para transformar lo que sea:
 *
 * ```tsx
 * <Pinned length={3} marks={[0.33, 0.66]} snap label={t('story')} onProgress={paint}>
 *   <Photo />           // .photo { transform: scale(calc(1 + var(--p) * 0.4)) }
 *   <Caption />         // [data-step='2'] .caption { opacity: 1 }
 * </Pinned>
 * ```
 *
 * - **Variable CSS `--p`** en `.mk-pinned` (la heredan los hijos).
 * - **`onProgress(p, { pinned })`** en cada cambio, y **`usePinnedProgress(fn)`**
 *   para cualquier descendiente (sin volver a renderizar).
 * - **`marks`**: umbrales que cuentan como pasos; escribe `data-step` (0…n) y
 *   llama a `onStep`. Lo demás lo hace el CSS con transiciones.
 * - **`snap`**: en celular el scroll aterriza en el inicio de cada tramo
 *   (`true`: en cada marca; un número: tramos iguales). `scroll-snap` nativo.
 * - **`smooth`**: segundos de suavizado del avance (0 = pegado al dedo).
 *
 * A diferencia de `Scene`, también se fija en **`suave`**: usa una medida por
 * cuadro con el reloj único, sin ScrollTrigger. En `minimo`, con movimiento
 * reducido, sin JavaScript, en ventanas de menos de 500 px de alto o si un
 * antepasado impide `sticky`, no se fija: el contenido va en flujo normal, `--p`
 * vale 1, `data-step` es el último y los avisos llegan una vez con
 * `(1, { pinned: false })`. La colección da el estado final con
 * `.mk-pinned:not([data-pinned])` o `[data-pin='flow']`.
 *
 * El alto lo reserva el CSS desde el primer pintado: no hay salto de maquetación.
 */

export interface PinnedState {
  /** `false` cuando la escena va en flujo normal (estado final). */
  pinned: boolean;
}

export type PinnedHandler = (progress: number, state: PinnedState) => void;

export interface PinnedProps {
  /** Pantallas de scroll que dura fijada (0.5–8). Por defecto, 2. */
  length?: number;
  /** Umbrales (0–1) que cuentan como pasos: `data-step` y `onStep`. */
  marks?: readonly number[];
  /** Aterrizaje en celular: `true` (en cada marca) o un número de tramos iguales. */
  snap?: boolean | number;
  /** Segundos de suavizado del avance. Por defecto, 0 (directo). */
  smooth?: number;
  onProgress?: PinnedHandler;
  onStep?: (step: number, state: PinnedState) => void;
  as?: 'section' | 'div' | 'article' | 'header';
  id?: string;
  /** Nombre accesible de la sección. */
  label?: string;
  level?: MotionLevel;
  className?: string;
  /** Capítulo que representa, para `Persistent` (`data-chapter`). */
  chapter?: string;
  children: ReactNode;
}

interface PinnedContextValue {
  subscribe: (handler: PinnedHandler) => () => void;
}

const TALL_QUERY = `(min-height: ${PINNED_MIN_HEIGHT}px)`;

function subscribeToHeight(onChange: () => void) {
  const query = window.matchMedia(TALL_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

const readTall = () => window.matchMedia(TALL_QUERY).matches;

const PinnedContext = createContext<PinnedContextValue | null>(null);

/**
 * Avance de la escena `Pinned` que lo contiene. `handler` se llama en cada
 * cambio (y una vez al suscribirse); fuera de un `Pinned` no se llama nunca.
 */
export function usePinnedProgress(handler: PinnedHandler): void {
  const context = useContext(PinnedContext);
  const latest = useLatest(handler);
  useEffect(() => {
    if (!context) return;
    return context.subscribe((progress, state) => latest.current(progress, state));
  }, [context, latest]);
}

export function Pinned({
  length,
  marks,
  snap = false,
  smooth = 0,
  onProgress,
  onStep,
  as = 'section',
  id,
  label,
  level: forcedLevel,
  className,
  chapter,
  children,
}: PinnedProps) {
  const level = useLevel(forcedLevel);
  const moves = allows.movement(level);
  const screens = pinnedLength(length);
  const marksKey = cleanMarks(marks).join(',');
  const stops = useMemo(
    () => snapPoints(snap, marksKey ? marksKey.split(',').map(Number) : []),
    [snap, marksKey],
  );
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useLatest(onProgress);
  const onStepRef = useLatest(onStep);
  const handlers = useRef(new Set<PinnedHandler>());
  const lastRef = useRef<{ progress: number; state: PinnedState } | null>(null);
  // Cambia cuando la ventana cruza el alto mínimo: vuelve a montar el efecto.
  const tall = useSyncExternalStore(subscribeToHeight, readTall, () => true);
  const Tag = as as 'section';

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const thresholds = marksKey ? marksKey.split(',').map(Number) : [];
    const count = thresholds.length;
    let lastText = '';
    let lastStep = -1;

    const emit = (progress: number, pinned: boolean) => {
      const state = { pinned };
      const text = progressText(progress);
      if (text !== lastText) {
        lastText = text;
        const value = Number(text);
        lastRef.current = { progress: value, state };
        if (pinned) root.style.setProperty('--p', text);
        onProgressRef.current?.(value, state);
        handlers.current.forEach((handler) => handler(value, state));
      }
      const step = count > 0 ? stepAt(progress, thresholds) : -1;
      if (step !== lastStep) {
        lastStep = step;
        root.dataset.step = String(step);
        onStepRef.current?.(step, state);
      }
    };

    const pinned = moves && tall && stickyWorks(stage);
    if (moves && tall && !pinned) root.dataset.pin = 'flow';
    if (!pinned) {
      // En flujo normal: estado final, una sola vez.
      emit(1, false);
      return () => {
        delete root.dataset.pin;
        delete root.dataset.step;
        lastRef.current = null;
      };
    }

    let value = -1;
    const stop = watchScroll(
      root,
      (rect, viewport) => stickyProgress(rect.top, rect.height, viewport),
      (target, deltaMs) => {
        // La primera medida y las del observador (0 ms) llegan sin suavizar.
        value = value < 0 || deltaMs === 0 ? target : smoothToward(value, target, deltaMs, smooth);
        emit(value, true);
      },
    );

    return () => {
      stop();
      root.style.removeProperty('--p');
      delete root.dataset.step;
      lastRef.current = null;
    };
  }, [moves, tall, smooth, marksKey, screens, onProgressRef, onStepRef]);

  const subscribe = useCallback((handler: PinnedHandler) => {
    handlers.current.add(handler);
    const last = lastRef.current;
    if (last) handler(last.progress, last.state);
    return () => {
      handlers.current.delete(handler);
    };
  }, []);
  const context = useMemo(() => ({ subscribe }), [subscribe]);

  return (
    <Tag
      ref={rootRef}
      id={id}
      className={cx('mk-pinned', className)}
      aria-label={label}
      data-level={level}
      data-pinned={moves ? '' : undefined}
      data-snap={moves && stops.length > 0 ? '' : undefined}
      data-chapter={chapter}
      style={{ '--mk-pinned-length': screens } as CSSProperties}
    >
      {moves
        ? stops.map((at) => (
            <span
              key={at}
              className="mk-pinned__snap"
              aria-hidden="true"
              style={{ '--mk-snap-at': at } as CSSProperties}
            />
          ))
        : null}
      <div ref={stageRef} className="mk-pinned__stage">
        <PinnedContext.Provider value={context}>{children}</PinnedContext.Provider>
      </div>
    </Tag>
  );
}

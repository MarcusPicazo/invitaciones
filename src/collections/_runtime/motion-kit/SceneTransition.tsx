'use client';

import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';

import type { Point, Size } from './curtain.logic';
import { durationFor, ease } from './easings';
import { cx, stickyWorks, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import {
  FX_COUNT,
  PLAY_TRIGGER,
  playSeconds,
  svgDataUri,
  tickRingSvg,
  transitionFrame,
  transitionOverlap,
  transitionState,
  transitionTravel,
  type LayerFrame,
  type TransitionMode,
  type TransitionPreset,
} from './sceneTransition.logic';
import { watchScroll } from './scroll';
import { progressText, smoothToward, stepToward, stickyProgress } from './scroll.logic';

import './SceneTransition.css';

/**
 * `SceneTransition` · la transición entre dos capítulos al hacer scroll.
 *
 * Se escribe **entre dos secciones**. Mientras el invitado recorre su tramo, el
 * suelo del capítulo siguiente (el "panel", con el color `to`) entra por encima
 * del final del capítulo anterior con la máscara de la colección; al terminar,
 * el capítulo siguiente llega justo debajo y sigue con el mismo fondo.
 *
 * ```tsx
 * <section className="story">…</section>
 * <SceneTransition preset="brush" to="var(--ink)" ink="var(--paper)" accent="var(--gold)">
 *   <BigWord text={t('chapter2')} />   // opcional: la entrada del capítulo siguiente
 * </SceneTransition>
 * <section className="place">…</section>   // mismo fondo que `to`
 * ```
 *
 * - `preset`: `brush`, `leaf`, `pageTurn`, `wave`, `iris`, `petals`,
 *   `stoneCurtain`, `glowSweep`, `blackout`, `diagonalWipe`, `sunset`, `spin15`.
 * - `mode="scrub"` (por defecto): el avance va pegado al scroll. `mode="play"`:
 *   al cruzar el umbral corre sola en `duration` segundos (0.5–0.9) y se
 *   deshace al volver.
 * - `travel`: pantallas de scroll que dura (0.9 en `scrub`, 0.45 en `play`).
 * - `overlap`: pantallas que se monta sobre el final del capítulo anterior
 *   (1 = empieza con su última pantalla completa a la vista). `hold` lo monta
 *   entero: si el capítulo anterior es un `Pinned` con `length ≥ travel`, sigue
 *   quieto debajo mientras lo cubren.
 * - Colores por props o variables CSS: `to` (`--mk-st-to`), `ink`
 *   (`--mk-st-ink`), `accent` (`--mk-st-accent`) y `from` (`--mk-st-from`, el
 *   reverso de la hoja en `pageTurn`).
 * - `children`: se ven dentro del panel, recortados con él (título del
 *   capítulo, `BigWord`, `Texture`). Sin hijos es solo el color.
 * - `--p` (0 → 1) queda en `.mk-st` y `data-state` dice `before|during|after`.
 *
 * Solo anima `clip-path`, `transform` y `opacity`. Funciona en `cine` y en
 * `suave`. En `minimo`, con movimiento reducido, sin JavaScript o si un
 * antepasado impide `sticky`, no ocupa tramo: el panel (si tiene hijos) va en
 * flujo normal y entra con un fundido de 200 ms.
 *
 * El alto y el solape se reservan por CSS desde el primer pintado.
 */

export type { TransitionMode, TransitionPreset } from './sceneTransition.logic';
export { TRANSITION_PRESETS } from './sceneTransition.logic';

export interface SceneTransitionProps {
  preset: TransitionPreset;
  mode?: TransitionMode;
  /** Segundos de la transición en `mode="play"` (0.5–0.9). Por defecto, 0.7. */
  duration?: number;
  /** Pantallas de scroll que dura. */
  travel?: number;
  /** Pantallas que se monta sobre el final del capítulo anterior. Por defecto, 1. */
  overlap?: number;
  /** El capítulo anterior (un `Pinned`) sigue quieto debajo durante todo el tramo. */
  hold?: boolean;
  /** Segundos de suavizado en `scrub`. Por defecto, 0.12. */
  smooth?: number;
  /** Fondo del capítulo que entra. */
  to?: string;
  /** Color del texto dentro del panel. */
  ink?: string;
  /** Color de los adornos (pasada clara, anillo, brillo, franja). */
  accent?: string;
  /** Color del capítulo que sale (reverso de la hoja en `pageTurn`). */
  from?: string;
  /** Origen de `iris`, `leaf` y `petals`, de 0 a 1. Por defecto, el centro. */
  origin?: Point;
  onProgress?: (progress: number) => void;
  id?: string;
  level?: MotionLevel;
  className?: string;
  children?: ReactNode;
}

const CENTER: Point = [0.5, 0.5];
const RING = svgDataUri(tickRingSvg(15));

function applyFrame(element: HTMLElement, frame: LayerFrame, cache: Map<HTMLElement, string>) {
  const key = `${frame.clip ?? ''}|${frame.transform ?? ''}|${frame.opacity ?? ''}`;
  if (cache.get(element) === key) return;
  cache.set(element, key);
  element.style.clipPath = frame.clip ?? '';
  element.style.transform = frame.transform ?? '';
  element.style.opacity = frame.opacity === undefined ? '' : String(frame.opacity);
}

function clearFrame(element: HTMLElement) {
  element.style.clipPath = '';
  element.style.transform = '';
  element.style.opacity = '';
}

export function SceneTransition({
  preset,
  mode = 'scrub',
  duration,
  travel,
  overlap,
  hold = false,
  smooth = 0.12,
  to,
  ink,
  accent,
  from,
  origin = CENTER,
  onProgress,
  id,
  level: forcedLevel,
  className,
  children,
}: SceneTransitionProps) {
  const level = useLevel(forcedLevel);
  const moves = allows.movement(level);
  const screens = transitionTravel(travel, mode);
  const over = transitionOverlap(overlap, screens, hold);
  const seconds = durationFor(level, playSeconds(duration));
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const onProgressRef = useLatest(onProgress);
  const [originX, originY] = origin;

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const panel = panelRef.current;
    if (!root || !stage || !panel) return;

    const pinned = moves && stickyWorks(stage);
    if (moves && !pinned) root.dataset.pin = 'flow';

    // ── En flujo normal (`minimo`, sin `sticky`): fundido de 200 ms al llegar ──
    if (!pinned) {
      let first = true;
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          if (first) {
            first = false;
            // Lo que ya está en pantalla al cargar no se toca.
            if (entry.isIntersecting) {
              observer.disconnect();
              return;
            }
            root.dataset.mkArmed = 'fade';
            return;
          }
          if (entry.isIntersecting) {
            root.dataset.mkShown = '';
            observer.disconnect();
          }
        },
        { rootMargin: '0px 0px -8% 0px' },
      );
      observer.observe(panel);
      return () => {
        observer.disconnect();
        delete root.dataset.pin;
        delete root.dataset.mkArmed;
        delete root.dataset.mkShown;
      };
    }

    // ── Fijada: el scroll (o el reloj, en `play`) mueve la máscara ──
    const layers = Array.from(stage.querySelectorAll<HTMLElement>(':scope > .mk-st__fx'));
    const cache = new Map<HTMLElement, string>();
    const size: Size = { width: stage.clientWidth, height: stage.clientHeight };
    const point: Point = [originX, originY];
    let shown = -1;
    let value = -1;

    const paint = (progress: number) => {
      const text = progressText(progress);
      const next = Number(text);
      if (next === shown) return;
      shown = next;
      const frame = transitionFrame(preset, next, size, point);
      applyFrame(panel, frame.panel, cache);
      layers.forEach((layer, index) => applyFrame(layer, frame.fx[index] ?? { opacity: 0 }, cache));
      root.style.setProperty('--p', text);
      root.dataset.state = transitionState(next);
      onProgressRef.current?.(next);
    };

    const resize = new ResizeObserver(() => {
      size.width = stage.clientWidth;
      size.height = stage.clientHeight;
      const current = shown;
      shown = -1;
      cache.clear();
      if (current >= 0) paint(current);
    });
    resize.observe(stage);

    const stop = watchScroll(
      root,
      (rect, viewport) => stickyProgress(rect.top, rect.height, viewport),
      (scrolled, deltaMs) => {
        if (mode === 'play') {
          const target = scrolled >= PLAY_TRIGGER ? 1 : 0;
          // Al cargar o al saltar de golpe no se anima: ya está antes o después.
          value = value < 0 || deltaMs === 0 ? target : stepToward(value, target, deltaMs, seconds);
          paint(ease.quint(value));
        } else {
          value =
            value < 0 || deltaMs === 0 ? scrolled : smoothToward(value, scrolled, deltaMs, smooth);
          paint(value);
        }
      },
    );
    root.dataset.mkArmed = 'pin';

    return () => {
      stop();
      resize.disconnect();
      clearFrame(panel);
      layers.forEach(clearFrame);
      root.style.removeProperty('--p');
      delete root.dataset.state;
      delete root.dataset.mkArmed;
    };
  }, [moves, preset, mode, seconds, smooth, screens, over, originX, originY, onProgressRef]);

  const style = useMemo(() => {
    const vars: Record<string, string | number> = {
      '--mk-st-travel': screens,
      '--mk-st-overlap': over,
    };
    if (to) vars['--mk-st-to'] = to;
    if (ink) vars['--mk-st-ink'] = ink;
    if (accent) vars['--mk-st-accent'] = accent;
    if (from) vars['--mk-st-from'] = from;
    if (preset === 'spin15') vars['--mk-st-ring'] = RING;
    return vars as CSSProperties;
  }, [screens, over, to, ink, accent, from, preset]);

  return (
    <div
      ref={rootRef}
      id={id}
      className={cx('mk-st', className)}
      data-level={level}
      data-preset={preset}
      data-mode={mode}
      data-pinned={moves ? '' : undefined}
      style={style}
    >
      <div ref={stageRef} className="mk-st__stage">
        {moves
          ? Array.from({ length: FX_COUNT[preset] }, (_, index) => (
              <span key={index} className="mk-st__fx" data-fx={index} aria-hidden="true" />
            ))
          : null}
        <div ref={panelRef} className="mk-st__panel">
          {children}
        </div>
      </div>
    </div>
  );
}

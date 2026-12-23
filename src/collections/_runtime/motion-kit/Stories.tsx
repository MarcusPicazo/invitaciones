'use client';

import {
  Children,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';

import { onVisibleTick } from './clock';
import { cx, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import {
  autoAdvances,
  barState,
  clampStory,
  isHold,
  stepStory,
  storyKey,
  storyProgress,
} from './stories.logic';

import './Stories.css';

/**
 * `Stories` · tarjetas verticales tipo historias.
 *
 * ```tsx
 * <Stories
 *   label={t('summary.title')}
 *   autoAdvanceMs={5000}
 *   labels={{ next: k('stories.next'), previous: k('stories.previous'),
 *     pause: k('stories.pause'), play: k('stories.play'),
 *     progress: (current, total) => k('stories.progress', { current, total }) }}
 *   onEnd={() => setShowRsvp(true)}
 * >
 *   <WelcomeCard /> <DateCard /> <PlaceCard />
 * </Stories>
 * ```
 *
 * Cada hijo es una tarjeta.
 *
 * - Tocar la mitad derecha avanza y la izquierda retrocede (son dos botones
 *   reales). Teclado: flechas, Inicio, Fin y espacio (pausa). Lo interactivo
 *   dentro de una tarjeta (enlaces, botones) sigue recibiendo sus toques.
 * - Barra segmentada arriba; con `autoAdvanceMs` cada tarjeta avanza sola. Se
 *   pausa manteniendo presionado, con el botón de pausa, fuera de pantalla y
 *   con la pestaña oculta.
 * - `onEnd` se llama al pasar de la última tarjeta (o `loop` para volver a empezar).
 * - Accesible: `aria-roledescription="carousel"`, cada tarjeta es un "slide"
 *   y el cambio se anuncia con `labels.progress` ("Tarjeta 2 de 5").
 * - `minimo`: sin avance automático (ni reloj); las tarjetas cambian por fundido.
 * - Por `ref`: `next()`, `previous()` y `goTo(index)`.
 */

export interface StoriesLabels {
  next: string;
  previous: string;
  pause: string;
  play: string;
  /** "Tarjeta {current} de {total}". */
  progress: (current: number, total: number) => string;
}

export interface StoriesHandle {
  next: () => void;
  previous: () => void;
  goTo: (index: number) => void;
}

export interface StoriesProps {
  /** Nombre accesible del conjunto ("Resumen del evento"). */
  label: string;
  labels: StoriesLabels;
  /** Cada hijo es una tarjeta. */
  children: ReactNode;
  /** Milisegundos por tarjeta. Sin valor, solo avanza con toques. */
  autoAdvanceMs?: number;
  /** Al terminar la última, vuelve a la primera. */
  loop?: boolean;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  /** Se intentó avanzar desde la última tarjeta. */
  onEnd?: () => void;
  level?: MotionLevel;
  className?: string;
  ref?: Ref<StoriesHandle>;
}

export function Stories({
  label,
  labels,
  children,
  autoAdvanceMs,
  loop = false,
  defaultIndex = 0,
  onChange,
  onEnd,
  level: forcedLevel,
  className,
  ref,
}: StoriesProps) {
  const level = useLevel(forcedLevel);
  const cards = Children.toArray(children);
  const count = cards.length;
  const auto = autoAdvances(autoAdvanceMs, allows.movement(level));

  const [index, setIndex] = useState(() => clampStory(defaultIndex, count));
  const [paused, setPaused] = useState(false);
  const current = clampStory(index, count);

  const rootRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(current);
  const elapsedRef = useRef(0);
  const holdingRef = useRef(false);
  const pressRef = useRef({ at: 0, held: false });
  const callbacks = useLatest({ onChange, onEnd });

  const show = useCallback(
    (next: number) => {
      const target = clampStory(next, count);
      elapsedRef.current = 0;
      if (target === indexRef.current) return;
      indexRef.current = target;
      setIndex(target);
      callbacks.current.onChange?.(target);
    },
    [callbacks, count],
  );

  const move = useCallback(
    (delta: 1 | -1) => {
      const step = stepStory(indexRef.current, delta, count, loop);
      if (step.ended) {
        // Se queda en la última, con la barra llena, y avisa a la colección.
        elapsedRef.current = Number.POSITIVE_INFINITY;
        callbacks.current.onEnd?.();
        return;
      }
      show(step.index);
    },
    [callbacks, count, loop, show],
  );

  useImperativeHandle(ref, () => ({ next: () => move(1), previous: () => move(-1), goTo: show }), [
    move,
    show,
  ]);

  // Avance automático: el reloj llena el segmento actual y pasa de tarjeta.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const fills = Array.from(root.querySelectorAll<HTMLElement>('.mk-stories__bar-fill'));
    const fill = fills[current];
    if (!auto || !fill || autoAdvanceMs === undefined) return;
    let painted = '';
    const paint = () => {
      const value = storyProgress(elapsedRef.current, autoAdvanceMs).toFixed(4);
      if (value === painted) return;
      painted = value;
      fill.style.transform = `scaleX(${value})`;
    };
    paint();
    if (paused) {
      return () => {
        fill.style.transform = '';
      };
    }
    const stop = onVisibleTick(root, (_time, deltaMs) => {
      if (holdingRef.current) return;
      if (elapsedRef.current < autoAdvanceMs) {
        elapsedRef.current += Math.min(deltaMs, 100);
        if (elapsedRef.current >= autoAdvanceMs) move(1);
      }
      paint();
    });
    return () => {
      stop();
      fill.style.transform = '';
    };
  }, [auto, autoAdvanceMs, current, paused, move]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const action = storyKey(event.key);
    if (!action) return;
    // El espacio sobre un botón o un campo es de ese control.
    if (action === 'toggle' && target !== event.currentTarget) return;
    if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    if (action === 'next') move(1);
    else if (action === 'previous') move(-1);
    else if (action === 'first') show(0);
    else if (action === 'last') show(count - 1);
    else if (auto) setPaused((value) => !value);
  };

  // Mantener presionado pausa; soltar reanuda sin cambiar de tarjeta.
  const press = {
    onPointerDown: () => {
      pressRef.current = { at: performance.now(), held: false };
      holdingRef.current = true;
    },
    onPointerUp: () => {
      pressRef.current.held = isHold(performance.now() - pressRef.current.at);
      holdingRef.current = false;
    },
    onPointerCancel: () => {
      pressRef.current.held = true;
      holdingRef.current = false;
    },
    onPointerLeave: () => {
      holdingRef.current = false;
    },
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  };
  const tap = (delta: 1 | -1) => {
    const wasHold = pressRef.current.held;
    pressRef.current.held = false;
    if (!wasHold) move(delta);
  };

  return (
    <div
      ref={rootRef}
      className={cx('mk-stories', className)}
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      data-level={level}
      data-auto={auto ? '' : undefined}
      data-paused={paused ? '' : undefined}
      onKeyDown={onKeyDown}
    >
      <div className="mk-stories__taps">
        <button
          type="button"
          className="mk-stories__tap"
          aria-label={labels.previous}
          data-stories="previous"
          onClick={() => tap(-1)}
          {...press}
        />
        <button
          type="button"
          className="mk-stories__tap"
          aria-label={labels.next}
          data-stories="next"
          onClick={() => tap(1)}
          {...press}
        />
      </div>
      <div className="mk-stories__cards">
        {cards.map((card, cardIndex) => {
          const state = barState(cardIndex, current);
          return (
            <div
              key={cardIndex}
              className="mk-stories__card"
              role="group"
              aria-roledescription="slide"
              aria-label={labels.progress(cardIndex + 1, count)}
              aria-hidden={state === 'current' ? undefined : true}
              inert={state !== 'current'}
              data-state={state}
            >
              {card}
            </div>
          );
        })}
      </div>
      <div className="mk-stories__bars" aria-hidden="true">
        {cards.map((_, barIndex) => (
          <span key={barIndex} className="mk-stories__bar" data-state={barState(barIndex, current)}>
            <span className="mk-stories__bar-fill" />
          </span>
        ))}
      </div>
      {auto ? (
        <button
          type="button"
          className="mk-stories__pause"
          aria-label={paused ? labels.play : labels.pause}
          aria-pressed={paused}
          data-stories="pause"
          onClick={() => setPaused((value) => !value)}
        >
          <svg viewBox="0 0 14 14" aria-hidden="true">
            {paused ? (
              <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
            ) : (
              <path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" />
            )}
          </svg>
        </button>
      ) : null}
      <p className="mk-stories__sr" aria-live="polite" aria-atomic="true">
        {labels.progress(current + 1, count)}
      </p>
    </div>
  );
}

'use client';

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { whileVisible } from './clock';
import { useLevel } from './MotionLevel';
import {
  applyAction,
  indexFromScroll,
  keyAction,
  remainingMs,
  segmentState,
  tapAction,
  type StoryAction,
} from './stories.logic';

import './motion-kit.css';

export interface StoriesLabels {
  /** Nombre accesible, p. ej. "Invitación en historias". */
  region: string;
  /** Botón siguiente, p. ej. "Siguiente". */
  next: string;
  /** Botón anterior, p. ej. "Anterior". */
  previous: string;
  /** Posición para lectores de pantalla, p. ej. `(3, 7) => "3 de 7"`. */
  position: (current: number, total: number) => string;
}

interface StoriesProps {
  /** Cada hijo es una tarjeta. */
  children: ReactNode;
  labels: StoriesLabels;
  /** Segundos por tarjeta antes de avanzar sola. 0 (por defecto) = solo con toques. */
  autoAdvance?: number;
  onIndexChange?: (index: number) => void;
  /** Se llama al intentar avanzar desde la última tarjeta. */
  onEnd?: () => void;
  level?: MotionLevel;
  className?: string;
}

const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [data-mk-no-tap]';

/**
 * Formato "historias": tarjetas a pantalla completa, toque a la derecha para
 * avanzar y a la izquierda para volver, barra de progreso arriba y teclado.
 *
 * Por debajo es un carrusel nativo con `scroll-snap`: sin JavaScript se desliza
 * con el dedo y todas las tarjetas están en el HTML. En `minimo` las tarjetas
 * cambian sin deslizamiento y no hay avance automático.
 */
export function Stories({
  children,
  labels,
  autoAdvance = 0,
  onIndexChange,
  onEnd,
  level: levelProp,
  className,
}: StoriesProps) {
  const level = useLevel(levelProp);
  const cards = Children.toArray(children);
  const count = cards.length;
  const viewportRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const [visible, setVisible] = useState(false);
  // El avance automático espera a que las historias estén en pantalla.
  const paused = held || !visible;
  const timing = useRef({ startedAt: 0, elapsed: 0 });
  const autoMs = level === 'minimo' ? 0 : Math.round(autoAdvance * 1000);

  const act = useCallback(
    (action: StoryAction) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const current = indexFromScroll(viewport.scrollLeft, viewport.clientWidth, count);
      const next = applyAction(current, count, action);
      if (next === current) {
        if (action === 'next') onEnd?.();
        return;
      }
      viewport.scrollTo({
        left: next * viewport.clientWidth,
        behavior: level === 'minimo' ? 'instant' : 'smooth',
      });
    },
    [count, level, onEnd],
  );

  const onScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const next = indexFromScroll(viewport.scrollLeft, viewport.clientWidth, count);
    if (next === index) return;
    timing.current = { startedAt: performance.now(), elapsed: 0 };
    setIndex(next);
    onIndexChange?.(next);
  };

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || autoMs <= 0) return;
    return whileVisible(viewport, setVisible);
  }, [autoMs]);

  // Avance automático: un temporizador por tarjeta, que respeta las pausas.
  useEffect(() => {
    if (autoMs <= 0 || paused) return;
    const clock = timing.current;
    clock.startedAt = performance.now();
    const timer = window.setTimeout(() => act('next'), remainingMs(autoMs, clock.elapsed));
    return () => {
      window.clearTimeout(timer);
      clock.elapsed += performance.now() - clock.startedAt;
    };
  }, [autoMs, paused, index, act]);

  const onTap = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest(INTERACTIVE)) return;
    const box = event.currentTarget.getBoundingClientRect();
    act(tapAction(event.clientX - box.left, box.width));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.target as Element).closest('input, select, textarea, button, a')) return;
    const action = keyAction(event.key);
    if (!action) return;
    event.preventDefault();
    act(action);
  };

  return (
    <section
      className={className ? `mk-stories ${className}` : 'mk-stories'}
      aria-label={labels.region}
      aria-roledescription="carousel"
      data-mk-level={level}
      data-paused={autoMs > 0 && paused ? '' : undefined}
      data-auto={autoMs > 0 ? '' : undefined}
      style={{ '--mk-stories-ms': `${autoMs}ms` } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <ol className="mk-stories-bar" aria-hidden="true">
        {cards.map((_, segment) => (
          <li key={segment} data-state={segmentState(segment, index)}>
            {/* La clave reinicia la animación del tramo al cambiar de tarjeta. */}
            <span key={segment === index ? `on-${index}` : 'off'} className="mk-stories-fill" />
          </li>
        ))}
      </ol>
      <div
        ref={viewportRef}
        className="mk-stories-viewport"
        tabIndex={0}
        onScroll={onScroll}
        onClick={onTap}
        onPointerDown={() => setHeld(true)}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onPointerLeave={() => setHeld(false)}
      >
        {cards.map((card, cardIndex) => (
          <div
            key={cardIndex}
            className="mk-stories-card"
            role="group"
            aria-roledescription="slide"
            aria-label={labels.position(cardIndex + 1, count)}
            data-active={cardIndex === index ? '' : undefined}
          >
            {card}
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mk-stories-nav"
        data-dir="previous"
        aria-label={labels.previous}
        disabled={index === 0}
        onClick={() => act('previous')}
      />
      <button
        type="button"
        className="mk-stories-nav"
        data-dir="next"
        aria-label={labels.next}
        disabled={index >= count - 1}
        onClick={() => act('next')}
      />
      <p className="mk-sr" aria-live="polite">
        {labels.position(index + 1, count)}
      </p>
    </section>
  );
}

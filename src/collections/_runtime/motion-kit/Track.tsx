'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import { useFinePointer } from '../environment';

import { loadKitGsap } from './clock';
import { cx, scrollWindowTo, stickyWorks, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import {
  itemStops,
  nearestIndex,
  stepStop,
  trackDistance,
  trackEdges,
  trackKey,
} from './track.logic';

import './Track.css';

/**
 * `Track` · pista horizontal (corte de honor, galería, itinerario).
 *
 * ```tsx
 * <Track label={t('court.title')} labels={{ previous: k('track.previous'),
 *   next: k('track.next'), hint: k('track.hint') }}>
 *   {people.map((person) => <PersonCard key={person.id} {...person} />)}
 * </Track>
 * ```
 *
 * Cada hijo directo es una parada de la pista.
 *
 * - Escritorio (puntero fino) + `cine`: la sección se fija y la pista avanza
 *   con el scroll vertical (ScrollTrigger). `pin={false}` lo evita.
 * - Móvil, `suave` y `minimo` (y el HTML del servidor): scroll horizontal
 *   nativo con `scroll-snap` y el arrastre con inercia del propio navegador.
 * - En los dos modos: botones anterior/siguiente (se desactivan en los
 *   extremos) y teclado sobre la pista (flechas, Inicio, Fin).
 * - `onIndexChange(index)` avisa qué parada queda al frente.
 */

export interface TrackLabels {
  previous: string;
  next: string;
  /** Pista de ayuda en pantallas táctiles ("Arrastra hacia los lados"). */
  hint?: string;
}

export interface TrackProps {
  /** Nombre accesible de la pista ("Corte de honor"). */
  label: string;
  labels: TrackLabels;
  children: ReactNode;
  /** `false`: nunca se fija; siempre scroll horizontal nativo. */
  pin?: boolean;
  onIndexChange?: (index: number) => void;
  level?: MotionLevel;
  className?: string;
}

interface TrackState {
  index: number;
  atStart: boolean;
  atEnd: boolean;
}

const INITIAL: TrackState = { index: 0, atStart: true, atEnd: false };

export function Track({
  label,
  labels,
  children,
  pin = true,
  onIndexChange,
  level: forcedLevel,
  className,
}: TrackProps) {
  const level = useLevel(forcedLevel);
  const finePointer = useFinePointer();
  const pinned = pin && finePointer && allows.depth(level);
  const smooth = allows.movement(level);

  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  /** Desplazamiento actual de la pista fijada, en px. */
  const offsetRef = useRef(0);
  const [state, setState] = useState<TrackState>(INITIAL);
  const reportedRef = useRef<TrackState>(INITIAL);
  const onIndexChangeRef = useLatest(onIndexChange);

  /** Paradas de la pista y su recorrido total, medidos en el momento. */
  const measure = useCallback(() => {
    const viewport = viewportRef.current;
    const strip = stripRef.current;
    if (!viewport || !strip) return { stops: [] as number[], distance: 0 };
    const origin = strip.getBoundingClientRect().left;
    const padding = Number.parseFloat(window.getComputedStyle(strip).paddingInlineStart) || 0;
    const distance = trackDistance(strip.scrollWidth, viewport.clientWidth);
    const lefts = Array.from(strip.children, (item) => {
      return item.getBoundingClientRect().left - origin - padding;
    });
    return { stops: itemStops(lefts, distance), distance };
  }, []);

  const report = useCallback(
    (position: number) => {
      const { stops, distance } = measure();
      const next: TrackState = {
        index: nearestIndex(stops, position),
        ...trackEdges(position, distance),
      };
      const previous = reportedRef.current;
      if (
        previous.index === next.index &&
        previous.atStart === next.atStart &&
        previous.atEnd === next.atEnd
      ) {
        return;
      }
      reportedRef.current = next;
      setState(next);
      if (previous.index !== next.index) onIndexChangeRef.current?.(next.index);
    },
    [measure, onIndexChangeRef],
  );

  // ── Modo nativo: el estado sale del scroll horizontal ──
  useEffect(() => {
    const viewport = viewportRef.current;
    if (pinned || !viewport) return;
    const update = () => report(viewport.scrollLeft);
    const observer = new ResizeObserver(update);
    observer.observe(viewport);
    viewport.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      viewport.removeEventListener('scroll', update);
    };
  }, [pinned, report]);

  // ── Modo fijado: la pista avanza con el scroll vertical ──
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const strip = stripRef.current;
    if (!pinned || !root || !stage || !viewport || !strip) return;

    let cancelled = false;
    let context: { revert: () => void } | undefined;
    let removeRefreshListener = () => {};

    void loadKitGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      viewport.scrollLeft = 0;
      root.dataset.pin = stickyWorks(stage) ? 'sticky' : 'fixed';
      let distance = 0;
      // El alto de la sección depende del ancho de la pista: se fija antes de que
      // ScrollTrigger mida (al crear y en cada `refresh`).
      const size = () => {
        distance = measure().distance;
        root.style.setProperty('--mk-track-distance', `${distance}px`);
      };
      size();
      ScrollTrigger.addEventListener('refreshInit', size);
      removeRefreshListener = () => ScrollTrigger.removeEventListener('refreshInit', size);

      context = gsap.context(() => {
        gsap.to(strip, {
          x: () => -distance,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.35,
            pin: root.dataset.pin === 'fixed' ? stage : false,
            pinSpacing: false,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              offsetRef.current = self.progress * distance;
              report(offsetRef.current);
            },
          },
        });
      }, root);
      void document.fonts?.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      removeRefreshListener();
      context?.revert();
      offsetRef.current = 0;
      root.style.removeProperty('--mk-track-distance');
      delete root.dataset.pin;
    };
  }, [pinned, measure, report]);

  const position = () => (pinned ? offsetRef.current : (viewportRef.current?.scrollLeft ?? 0));

  const goTo = (stop: number) => {
    const root = rootRef.current;
    const viewport = viewportRef.current;
    if (!root || !viewport) return;
    if (pinned) {
      // En la pista fijada, cada píxel horizontal es un píxel de scroll vertical.
      const top = root.getBoundingClientRect().top + window.scrollY;
      scrollWindowTo(top + stop, true);
    } else {
      viewport.scrollTo({ left: stop, behavior: smooth ? 'smooth' : 'auto' });
    }
  };

  const step = (delta: 1 | -1) => goTo(stepStop(measure().stops, position(), delta));

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const action = trackKey(event.key);
    if (!action) return;
    event.preventDefault();
    const { stops } = measure();
    if (action === 'next') step(1);
    else if (action === 'previous') step(-1);
    else goTo((action === 'first' ? stops[0] : stops.at(-1)) ?? 0);
  };

  // Al tabular a un elemento que no se ve, la pista fijada lo trae al frente.
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const strip = stripRef.current;
    const viewport = viewportRef.current;
    if (!pinned || !strip || !viewport) return;
    viewport.scrollLeft = 0;
    const index = Array.from(strip.children).findIndex((item) => item.contains(event.target));
    const stop = measure().stops[index];
    if (stop !== undefined && index !== state.index) goTo(stop);
  };

  return (
    <div
      ref={rootRef}
      className={cx('mk-track', className)}
      data-level={level}
      data-mode={pinned ? 'pinned' : 'native'}
    >
      <div ref={stageRef} className="mk-track__stage">
        {/* La pista se enfoca para moverla con el teclado: es una región con scroll. */}
        <div
          ref={viewportRef}
          className="mk-track__viewport"
          role="group"
          aria-label={label}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
        >
          <div ref={stripRef} className="mk-track__strip">
            {children}
          </div>
        </div>
        <div className="mk-track__controls">
          <button
            type="button"
            className="mk-track__button"
            aria-label={labels.previous}
            aria-disabled={state.atStart}
            data-track="previous"
            onClick={() => step(-1)}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
          <button
            type="button"
            className="mk-track__button"
            aria-label={labels.next}
            aria-disabled={state.atEnd}
            data-track="next"
            onClick={() => step(1)}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </button>
        </div>
        {labels.hint ? <p className="mk-track__hint">{labels.hint}</p> : null}
      </div>
    </div>
  );
}

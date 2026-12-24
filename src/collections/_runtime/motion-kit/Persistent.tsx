'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

import { cx, stickyWorks, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';
import {
  pickChapter,
  resolveState,
  safeArea,
  stateFor,
  stateVars,
  type PersistentState,
  type SafeArea,
} from './persistent.logic';

import './Persistent.css';

/**
 * `Persistent` · el hilo de la pieza: un elemento fijo (el sol, el sello, el
 * birrete…) que cambia de estado al pasar de un capítulo a otro.
 *
 * ```tsx
 * <div className="piece" style={{ position: 'relative', isolation: 'isolate' }}>
 *   <Persistent
 *     states={{
 *       cover: { x: 50, y: 34, scale: 1 },
 *       story: { x: 84, y: 16, scale: 0.4, rotate: 40 },
 *       place: { x: 18, y: 70, scale: 1.6, color: 'var(--ember)' },
 *       rsvp:  { x: 50, y: 50, scale: 3.2, opacity: 0.25 },
 *     }}
 *   >
 *     <Sun />
 *   </Persistent>
 *   <section data-chapter="cover">…</section>
 *   <section data-chapter="story">…</section>
 * </div>
 * ```
 *
 * - Se escribe como **primer hijo del contenedor alto de la pieza**. La capa es
 *   un ancla `sticky` de alto cero: acompaña mientras ese contenedor está en
 *   pantalla y no ocupa sitio (si `sticky` no es posible, se fija a la ventana).
 * - El capítulo activo es la sección marcada (`chapters`, por defecto
 *   `[data-chapter]`) que cruza el centro de la pantalla; se detecta con
 *   `IntersectionObserver`, sin escuchar el scroll. Un capítulo sin estado
 *   declarado deja el elemento como estaba.
 * - `states`: por capítulo, `x`/`y` (centro, en % de la pantalla), `scale`,
 *   `rotate`, `opacity`, `color` y `clip` (forma). El viaje lo hace una
 *   transición CSS de `transform`, `opacity`, `color` y `clip-path`.
 * - **Zona segura** (`safe`): el centro nunca entra en los márgenes donde viven
 *   el interruptor, el sonido y los botones. La capa no recibe toques, va con
 *   `aria-hidden` y por defecto queda **detrás** del contenido (`layer="front"`
 *   la pone delante; el contenedor necesita `isolation: isolate`).
 * - `data-chapter-active="<nombre>"` en la capa, por si el dibujo quiere
 *   cambiar algo más con CSS, y `onChapter`.
 * - Fuera de pantalla se oculta y sus animaciones se pausan. En `minimo` no
 *   viaja: se queda quieto en su primer estado, arriba de la pieza.
 */

export type { PersistentState, SafeArea } from './persistent.logic';

export interface PersistentProps {
  /** Estado por capítulo (la clave es el valor de `data-chapter`). */
  states: Readonly<Record<string, PersistentState>>;
  /** Estado antes de detectar capítulo y en `minimo`. Por defecto, el primero. */
  initial?: string;
  /** Selector de las secciones marcadas. Por defecto, `[data-chapter]`. */
  chapters?: string;
  /** Dónde buscar las secciones. Por defecto, el contenedor de la capa. */
  within?: RefObject<Element | null>;
  /** Márgenes de la zona segura, en % de la pantalla. */
  safe?: Partial<SafeArea>;
  layer?: 'behind' | 'front';
  onChapter?: (chapter: string) => void;
  level?: MotionLevel;
  className?: string;
  children: ReactNode;
}

export function Persistent({
  states,
  initial,
  chapters = '[data-chapter]',
  within,
  safe,
  layer = 'behind',
  onChapter,
  level: forcedLevel,
  className,
  children,
}: PersistentProps) {
  const level = useLevel(forcedLevel);
  const moves = allows.movement(level);
  const rootRef = useRef<HTMLDivElement>(null);
  const [chapter, setChapter] = useState<string | undefined>(undefined);
  const onChapterRef = useLatest(onChapter);
  const names = Object.keys(states).join('|');

  useEffect(() => {
    const root = rootRef.current;
    const scope = within?.current ?? root?.parentElement;
    if (!root || !scope || !moves) return;

    if (!stickyWorks(root)) root.dataset.pin = 'fixed';

    const sections = Array.from(scope.querySelectorAll<HTMLElement>(chapters));
    const order = sections.map((section) => section.dataset.chapter ?? '');
    const crossing = new Set<string>();
    let current: string | undefined;

    // Una línea a media pantalla: el capítulo que la cruza es el activo.
    const reader = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const name = (entry.target as HTMLElement).dataset.chapter ?? '';
          if (entry.isIntersecting) crossing.add(name);
          else crossing.delete(name);
        }
        const next = pickChapter(order, crossing, current);
        if (next === undefined || next === current) return;
        current = next;
        setChapter(next);
        onChapterRef.current?.(next);
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    sections.forEach((section) => reader.observe(section));

    // Fuera de pantalla: oculto y en pausa.
    const presence = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      if (entry.isIntersecting) delete root.dataset.paused;
      else root.dataset.paused = '';
    });
    presence.observe(scope);

    return () => {
      reader.disconnect();
      presence.disconnect();
      delete root.dataset.pin;
      delete root.dataset.paused;
    };
  }, [moves, chapters, within, names, onChapterRef]);

  const active = stateFor(states, moves ? chapter : undefined, initial);
  const style = useMemo(
    () =>
      stateVars(resolveState(active ? states[active] : undefined, safeArea(safe))) as CSSProperties,
    [active, states, safe],
  );

  return (
    <div
      ref={rootRef}
      className={cx('mk-persistent', className)}
      aria-hidden="true"
      data-level={level}
      data-layer={layer}
      data-follow={moves ? '' : undefined}
      data-chapter-active={active}
    >
      <div className="mk-persistent__view">
        <div className="mk-persistent__item" style={style}>
          {children}
        </div>
      </div>
    </div>
  );
}

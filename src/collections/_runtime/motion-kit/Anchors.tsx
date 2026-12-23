'use client';

import { useEffect, useId, useRef, useState } from 'react';

import { acquireSmoothScroll } from './clock';
import {
  anchorPositions,
  cruiseEase,
  cruiseSeconds,
  cutsCruise,
  isPassiveKey,
  landingAnchor,
  landingEase,
  landingSeconds,
  nextStop,
  type ScrollDirection,
} from './anchors.logic';
import { cx, useLatest, useLevel } from './internal';
import { allows, type MotionLevel } from './levels';

import './Anchors.css';

/**
 * `Anchors` · scroll con anclas suaves y "modo cine".
 *
 * ```tsx
 * useAnchors({ selector: '[data-anchor]', enabled: introDone });
 * <CinemaMode selector="[data-anchor]" labels={{ cinema: k('anchors.cinema'),
 *   pause: k('anchors.pause'), label: k('anchors.label') }} />
 * ```
 *
 * - `useAnchors`: al soltar el scroll, la página aterriza sola en el punto de
 *   interés más cercano (el borde superior de cada elemento ancla), con una
 *   interpolación larga. Respeta hacia dónde iba el invitado y no actúa si la
 *   más cercana queda lejos (`range`, en pantallas). Cualquier gesto la corta.
 * - `CinemaMode`: botón que recorre la página sola, de ancla en ancla, con una
 *   pausa en cada una. Se detiene con cualquier toque, rueda o tecla, con el
 *   propio botón y al llegar al final.
 * - Los dos usan Lenis (`acquireSmoothScroll`) y solo existen en `cine`. En
 *   `suave` y `minimo` las anclas no actúan y el botón no se pinta.
 * - Las anclas se indican con `selector` (se busca en el documento) o con
 *   `elements`. Se miden en el momento de usarlas, así que soportan cambios de
 *   tamaño y secciones fijadas.
 */

export interface AnchorSource {
  /** Selector CSS de los elementos ancla. */
  selector?: string;
  /** O los elementos, directamente. */
  elements?: readonly (Element | null)[];
  /** Píxeles que se dejan libres arriba (por ejemplo, una barra fija). */
  offset?: number;
}

function measureAnchors(source: AnchorSource, limit: number): number[] {
  const nodes = source.elements
    ? source.elements.filter((node): node is Element => node !== null)
    : source.selector
      ? Array.from(document.querySelectorAll(source.selector))
      : [];
  const scroll = window.scrollY;
  return anchorPositions(
    nodes.map((node) => node.getBoundingClientRect().top + scroll),
    limit,
    source.offset,
  );
}

export interface AnchorsOptions extends AnchorSource {
  /** `false` las apaga (por ejemplo, mientras la apertura está abierta). */
  enabled?: boolean;
  /** Distancia máxima a la que un ancla atrae, en pantallas. Por defecto, media. */
  range?: number;
  /** Milisegundos de quietud antes de aterrizar. */
  idleMs?: number;
  level?: MotionLevel;
}

export function useAnchors(options: AnchorsOptions): void {
  const { enabled = true, range = 0.5, idleMs = 160, level: forcedLevel } = options;
  const level = useLevel(forcedLevel);
  const active = enabled && allows.smoothScroll(level);
  const source = useLatest<AnchorSource>({
    selector: options.selector,
    elements: options.elements,
    offset: options.offset,
  });

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let teardown = () => {};

    void acquireSmoothScroll().then(({ lenis, release }) => {
      if (cancelled) {
        release();
        return;
      }
      let timer: number | undefined;
      let touching = false;
      let lastScroll = lenis.scroll;
      let direction: ScrollDirection = 0;

      const land = () => {
        if (touching) return;
        const scroll = lenis.scroll;
        const viewport = window.innerHeight;
        const target = landingAnchor(
          measureAnchors(source.current, lenis.limit),
          scroll,
          viewport * range,
          direction,
        );
        direction = 0;
        if (target === null) return;
        lenis.scrollTo(target, {
          duration: landingSeconds(target - scroll, viewport),
          easing: landingEase,
        });
      };
      const settleSoon = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(land, idleMs);
      };
      const offScroll = lenis.on('scroll', () => {
        const scroll = lenis.scroll;
        if (Math.abs(scroll - lastScroll) > 0.5) direction = scroll > lastScroll ? 1 : -1;
        lastScroll = scroll;
        settleSoon();
      });
      const onTouchStart = () => {
        touching = true;
        window.clearTimeout(timer);
      };
      const onTouchEnd = () => {
        touching = false;
        settleSoon();
      };
      window.addEventListener('touchstart', onTouchStart, { passive: true });
      window.addEventListener('touchend', onTouchEnd, { passive: true });
      window.addEventListener('touchcancel', onTouchEnd, { passive: true });

      teardown = () => {
        window.clearTimeout(timer);
        offScroll();
        window.removeEventListener('touchstart', onTouchStart);
        window.removeEventListener('touchend', onTouchEnd);
        window.removeEventListener('touchcancel', onTouchEnd);
        release();
      };
    });

    return () => {
      cancelled = true;
      teardown();
    };
  }, [active, range, idleMs, source]);
}

export interface CinemaLabels {
  /** "Modo cine": texto del botón apagado. */
  cinema: string;
  /** "Pausar": texto del botón mientras recorre. */
  pause: string;
  /** Descripción para lectores de pantalla ("Recorre la página sola"). */
  label?: string;
}

export interface CinemaModeProps extends AnchorSource {
  labels: CinemaLabels;
  /** Velocidad del recorrido, en px por segundo. */
  speed?: number;
  /** Pausa en cada ancla, en milisegundos. */
  holdMs?: number;
  /** Avisa cuando empieza y cuando se detiene. */
  onChange?: (playing: boolean) => void;
  level?: MotionLevel;
  className?: string;
}

export function CinemaMode({
  labels,
  selector,
  elements,
  offset,
  speed = 140,
  holdMs = 1600,
  onChange,
  level: forcedLevel,
  className,
}: CinemaModeProps) {
  const level = useLevel(forcedLevel);
  const available = allows.smoothScroll(level);
  const [playing, setPlaying] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();
  const source = useLatest<AnchorSource>({ selector, elements, offset });
  const onChangeRef = useLatest(onChange);
  const running = playing && available;

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    let teardown = () => {};
    const notify = (value: boolean) => onChangeRef.current?.(value);
    notify(true);

    void acquireSmoothScroll().then(({ lenis, release }) => {
      if (cancelled) {
        release();
        return;
      }
      let holdTimer: number | undefined;
      let cruising = false;
      let takenOver: string | undefined;

      const stop = () => setPlaying(false);
      const advance = () => {
        const scroll = lenis.scroll;
        const target = nextStop(measureAnchors(source.current, lenis.limit), scroll, lenis.limit);
        if (target === null) {
          stop();
          return;
        }
        cruising = true;
        lenis.scrollTo(target, {
          duration: cruiseSeconds(target - scroll, speed),
          easing: cruiseEase,
          onComplete: () => {
            cruising = false;
            holdTimer = window.setTimeout(advance, holdMs);
          },
        });
      };

      // Cualquier gesto del invitado le devuelve el control.
      const takeOver = (event: Event) => {
        const button = buttonRef.current;
        const onButton =
          button !== null && event.target instanceof Node && button.contains(event.target);
        if (event instanceof KeyboardEvent) {
          if (isPassiveKey(event.key)) return;
          // Enter y espacio sobre el botón ya lo apagan con su propio clic.
          if (onButton && (event.key === 'Enter' || event.key === ' ')) return;
        } else if (onButton && event.type !== 'wheel') {
          // Tocar el botón lo apaga con su clic; apagarlo aquí lo volvería a encender.
          return;
        }
        takenOver = event.type;
        stop();
      };
      const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
      events.forEach((name) =>
        window.addEventListener(name, takeOver, { passive: true, capture: true }),
      );
      advance();

      teardown = () => {
        window.clearTimeout(holdTimer);
        events.forEach((name) => window.removeEventListener(name, takeOver, { capture: true }));
        // Si lo paró el botón, un toque o una tecla, el recorrido en curso se corta
        // donde va. Si lo paró la rueda, Lenis ya está siguiendo ese gesto.
        // (`scrollTo(lenis.scroll)` no sirve: Lenis lo ignora porque ya "va" a ese punto.)
        if (cruising && cutsCruise(takenOver) && !lenis.isStopped) {
          lenis.stop();
          lenis.start();
        }
        release();
      };
    });

    return () => {
      cancelled = true;
      teardown();
      notify(false);
    };
  }, [running, speed, holdMs, source, onChangeRef]);

  if (!available) return null;

  return (
    <button
      ref={buttonRef}
      type="button"
      className={cx('mk-cinema', className)}
      aria-pressed={running}
      aria-describedby={labels.label ? descriptionId : undefined}
      data-level={level}
      onClick={() => setPlaying((current) => !current)}
    >
      <svg className="mk-cinema__icon" viewBox="0 0 14 14" aria-hidden="true">
        {running ? (
          <path d="M3 2h3v10H3zM8 2h3v10H8z" fill="currentColor" />
        ) : (
          <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
        )}
      </svg>
      <span>{running ? labels.pause : labels.cinema}</span>
      {labels.label ? (
        <span id={descriptionId} className="mk-cinema__sr">
          {labels.label}
        </span>
      ) : null}
    </button>
  );
}

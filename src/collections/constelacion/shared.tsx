'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';

import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import { pad, splitGraphemes, useCountdown, useMotion } from '../_runtime';
import { loadKitGsap } from '../_runtime/motion-kit/clock';
import { Curtain, type CurtainHandle, type CurtainMask } from '../_runtime/motion-kit/Curtain';
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import {
  MotionToggle,
  useMotionLevel,
  type MotionControl,
} from '../_runtime/motion-kit/MotionLevel';
import { useTiltPermission } from '../_runtime/motion-kit/Tilt';

import { bayer, Binary, Spark } from './art';
import { starOutline } from './stars';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten la invitación, la página del evento y el álbum de
 * Constelación. Nada lleva texto fijo: todo sale de `messages/*.json`, de los
 * textos de la biblioteca o de los datos del evento.
 */

// ── Despertar: lo decorativo llega después del primer pintado ───────────────

const WAKE_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];

function useAwake(enabled: boolean, delayMs: number): boolean {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    if (awake || !enabled) return;
    const wake = () => setAwake(true);
    const timer = window.setTimeout(wake, delayMs);
    const options = { passive: true, capture: true } as const;
    for (const name of WAKE_EVENTS) window.addEventListener(name, wake, options);
    return () => {
      window.clearTimeout(timer);
      for (const name of WAKE_EVENTS) window.removeEventListener(name, wake, options);
    };
  }, [awake, enabled, delayMs]);
  return awake && enabled;
}

/**
 * El nivel de movimiento que reciben la biblioteca y el movimiento propio de la
 * colección. Vale `minimo` hasta que el cielo despierta (primer gesto del
 * invitado o unos segundos después de cargar): así nadie descarga GSAP ni monta
 * un lienzo antes de que la página se lea completa, ni antes de saber si el
 * invitado pidió menos movimiento. El aspecto no cambia: `data-level` de la
 * raíz lleva el nivel real desde el primer pintado.
 */
export function useKitMotion(motion: MotionControl, delayMs = 9000): MotionControl {
  const awake = useAwake(motion.level !== 'minimo', delayMs);
  return useMemo(() => (awake ? motion : { ...motion, level: 'minimo' }), [awake, motion]);
}

/** Pide GSAP en cuanto el cielo despierta, para que la apertura no espere. */
export function usePreloadClock(level: MotionLevel): void {
  useEffect(() => {
    if (level !== 'minimo') void loadKitGsap();
  }, [level]);
}

/**
 * Movimiento con scroll de Constelación. Nunca corre en `minimo`.
 *
 * - `[data-co-rise]` (bloques) y `[data-co-draw]` (líneas) entran con CSS: un
 *   observador les pone `data-co-in` al asomarse. Lo que ya está en pantalla
 *   al armar no se esconde.
 * - Solo en `cine`: los nombres y la carta celeste de la portada se quedan
 *   atrás al bajar, y los planos del horizonte suben a distinta velocidad,
 *   como si la cámara aterrizara.
 */
export function useConstelacionMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: readonly unknown[],
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-co-rise], [data-co-draw]'));
    const fold = window.innerHeight * 0.94;
    const waiting = items.filter((element) => {
      if (element.getBoundingClientRect().top >= fold) return true;
      element.dataset.coIn = 'now';
      return false;
    });
    root.dataset.coArmed = '';
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.coIn = '';
          watcher.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    waiting.forEach((element) => watcher.observe(element));
    return () => {
      watcher.disconnect();
      delete root.dataset.coArmed;
      items.forEach((element) => delete element.dataset.coIn);
    };
    // Las dependencias las decide quien llama (idioma, apertura terminada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);

  useMotion(
    rootRef,
    level === 'cine',
    ({ gsap, root }) => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
      all('[data-co-drift]').forEach((element) => {
        gsap.to(element, {
          yPercent: Number(element.dataset.coDrift) || -18,
          ease: 'none',
          scrollTrigger: { trigger: element, start: 'top 20%', end: 'bottom top', scrub: true },
        });
      });
      all('.co-horizon').forEach((horizon) => {
        gsap.utils.toArray<SVGGElement>('[data-co-depth]', horizon).forEach((layer) => {
          gsap.fromTo(
            layer,
            { y: 90 * Number(layer.dataset.coDepth) },
            {
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: horizon,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: true,
              },
            },
          );
        });
      });
    },
    [level, ...deps],
  );
}

/** `true` un instante después de montar: ahí se montan los módulos que piden GSAP al nacer. */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return settled;
}

// ── Transición propia: iris que se abre como una estrella ───────────────────

const STAR_MASK: CurtainMask = { kind: 'shape', points: starOutline(8, 0.36) };

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Cortina de estrella para pasar de una pieza a otra, cambiar de idioma y
 * saltar entre capítulos: un destello crece hasta tapar la pantalla, se hace el
 * cambio y se abre como un iris con forma de estrella.
 */
export function useStarCurtain() {
  const ref = useRef<CurtainHandle>(null);

  const play = useCallback(async (onCovered?: () => void | Promise<void>) => {
    if (ref.current) await ref.current.play(onCovered);
    else await onCovered?.();
  }, []);

  /** Para `onClick` de un enlace a otra pieza. Respeta abrir en otra pestaña. */
  const follow = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = event.currentTarget.getAttribute('href');
      if (!href) return;
      event.preventDefault();
      void play(async () => {
        window.location.assign(href);
        // La estrella se queda puesta mientras llega la otra pieza.
        await wait(900);
      });
    },
    [play],
  );

  return { ref, play, follow };
}

/** La cortina en sí. Va una vez por pieza, con el `ref` de `useStarCurtain`. */
export function StarCurtain({ ref, initials }: { ref: Ref<CurtainHandle>; initials: string[] }) {
  const settled = useSettled();
  if (!settled) return null;
  return (
    <Curtain ref={ref} variant="mask" mask={STAR_MASK} duration={0.75} className="co-curtain">
      <Binary initials={initials} />
    </Curtain>
  );
}

// ── Controles fijos: idioma, animaciones, sensor y sonido ───────────────────

interface ControlsProps {
  data: EventData;
  locale: Locale;
  onLocaleChange: ((locale: Locale) => void) | undefined;
  /** Cambia de idioma detrás de la cortina de estrella. */
  play: (onCovered?: () => void | Promise<void>) => Promise<void>;
  label: string;
  children?: ReactNode;
}

/**
 * Barra discreta arriba a la derecha. El botón de idioma solo aparece si el
 * evento tiene más de un idioma; el interruptor "Animaciones", siempre; y el
 * de "Mover con tu teléfono", solo donde el sensor pide permiso (iPhone).
 */
export function Controls({ data, locale, onLocaleChange, play, label, children }: ControlsProps) {
  const kit = getKitTranslator(locale);
  const level = useMotionLevel();
  const tilt = useTiltPermission();
  const next = locales.find(
    (candidate) => candidate !== locale && data.locales.includes(candidate),
  );
  return (
    <div className="co-controls" role="group" aria-label={label}>
      {onLocaleChange && next ? (
        <button
          type="button"
          className="co-pill"
          lang={next}
          data-switch-locale={next}
          onClick={() => void play(() => onLocaleChange(next))}
        >
          {localeNames[next]}
        </button>
      ) : null}
      <MotionToggle
        className="co-pill"
        label={kit('motion.label')}
        on={kit('motion.on')}
        off={kit('motion.off')}
      />
      {level === 'cine' && tilt.state === 'prompt' ? (
        <button type="button" className="co-pill" onClick={() => void tilt.request()}>
          {kit('tilt.allow')}
        </button>
      ) : null}
      {children}
    </div>
  );
}

// ── Nombres ────────────────────────────────────────────────────────────────

/** Iniciales de los protagonistas, para la estrella doble. */
export function initialsOf(view: EventView): string[] {
  return view.names
    .slice(0, 2)
    .map((name) => splitGraphemes(name.trim())[0]?.toLocaleUpperCase(view.locale) ?? '')
    .filter(Boolean);
}

/** Renglones del título: con dos protagonistas, uno por renglón. */
export function nameLines(view: EventView): string[] {
  const [first, second] = view.names;
  return first && second && view.names.length === 2 ? [first, second] : [view.title || first || ''];
}

interface NamesProps {
  view: EventView;
  and: string;
  as?: 'h1' | 'p';
  className?: string;
  ref?: Ref<HTMLHeadingElement>;
}

/**
 * Los nombres de la pareja, en grande. Están en el HTML desde el primer
 * pintado; los lectores de pantalla leen el título entero.
 */
export function Names({ view, and, as = 'h1', className, ref }: NamesProps) {
  const lines = nameLines(view);
  // El segundo renglón lleva el "&" delante: cuenta para el tamaño.
  const longest = Math.max(
    ...lines.map((line, index) => splitGraphemes(line).length + (index > 0 ? 2 : 0)),
  );
  const Tag = as as 'h1';
  return (
    <Tag
      ref={ref}
      className={className ? `co-names ${className}` : 'co-names'}
      data-size={longest > 20 ? 's' : longest > 11 ? 'm' : longest > 7 ? 'l' : 'xl'}
    >
      {lines.map((line, index) => (
        <span key={index} className="co-names__line">
          {index > 0 ? <span className="co-names__amp">{and} </span> : null}
          {line}{' '}
        </span>
      ))}
    </Tag>
  );
}

/** Fecha y hora del evento como se acostumbra en el idioma. */
export function eventDateLine(view: EventView, data: EventData, t: Translator): string {
  return t('hero.at', {
    date: view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    time: view.time(data.time),
  });
}

// ── Secciones ──────────────────────────────────────────────────────────────

interface SectionProps {
  /** Id de la sección (el de `sections` del manifiesto en la página del evento). */
  id: string;
  /** Lugar en el catálogo: 0 es α, 1 es β… */
  order?: number;
  title?: string;
  lead?: string;
  /** Nombre accesible, para las secciones sin título visible. */
  label?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Una sección, como lámina de atlas: su letra de catálogo, una línea fina que
 * se traza y el título.
 */
export function Section({ id, order, title, lead, label, className, children }: SectionProps) {
  const headingId = `co-${id}-title`;
  return (
    <section
      id={`co-${id}`}
      className={className ? `co-section ${className}` : 'co-section'}
      data-section={id}
      aria-labelledby={title ? headingId : undefined}
      aria-label={title ? undefined : label}
      tabIndex={-1}
    >
      {title ? (
        <header className="co-head">
          <p className="co-head__mark" aria-hidden="true">
            <Spark />
            {order === undefined ? null : <span>{bayer(order)}</span>}
            <span className="co-head__rule" data-co-draw="" />
          </p>
          <h2 id={headingId} className="co-title" data-co-rise="">
            {title}
          </h2>
          {lead ? (
            <p className="co-lede" data-co-rise="">
              {lead}
            </p>
          ) : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function Countdown({ view, t }: { view: EventView; t: Translator }) {
  const left = useCountdown(view.startsAtMs);
  if (left?.done) {
    return (
      <p className="co-count-done" data-co-rise="">
        {t('countdown.done')}
      </p>
    );
  }
  const units = [
    ['days', left ? view.number(left.days) : '--'],
    ['hours', left ? pad(left.hours) : '--'],
    ['minutes', left ? pad(left.minutes) : '--'],
    ['seconds', left ? pad(left.seconds) : '--'],
  ] as const;
  return (
    // El contador cambia cada segundo: no se anuncia a lectores de pantalla en cada tic.
    <dl className="co-count" aria-label={t('countdown.title')} data-co-rise="">
      {units.map(([unit, value]) => (
        <div key={unit}>
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Los lugares de la noche: cada uno es una estrella de la misma línea. */
export function VenueList({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  return (
    <ol className="co-venues">
      {data.venues.map((venue) => (
        <li key={venue.id} data-co-rise="">
          <Spark />
          <p className="co-label">
            {t(`venues.${venue.kind}`)}
            {venue.time ? (
              <span className="co-venues__time"> · {view.time(venue.time)}</span>
            ) : null}
          </p>
          <h3 className="co-h3">{venue.name}</h3>
          {venue.address ? <p className="co-muted">{venue.address}</p> : null}
          {view.text(venue.note) ? (
            <p className="co-venues__note">{view.text(venue.note)}</p>
          ) : null}
          {venue.mapUrl ? (
            <a
              className="co-link"
              href={venue.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('venues.mapOf', { name: venue.name })}
            >
              {t('venues.map')}
            </a>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

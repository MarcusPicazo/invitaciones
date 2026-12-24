import {
  Fragment,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import { pad, splitGraphemes, useCountdown, useMotion } from '../_runtime';
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle, type MotionControl } from '../_runtime/motion-kit/MotionLevel';
import { Tilt } from '../_runtime/motion-kit/Tilt';

import { Monogram } from './art';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten las piezas de Piedra. Nada aquí lleva texto fijo: todo
 * sale de `messages/*.json`, de la biblioteca de movimiento o de los datos.
 */

interface LanguageButtonProps {
  data: EventData;
  locale: Locale;
  onLocaleChange: ((locale: Locale) => void) | undefined;
}

/** Botón de idioma. Solo aparece si el evento tiene más de un idioma activo. */
export function LanguageButton({ data, locale, onLocaleChange }: LanguageButtonProps) {
  const next = locales.find(
    (candidate) => candidate !== locale && data.locales.includes(candidate),
  );
  if (!onLocaleChange || !next) return null;
  return (
    <button
      type="button"
      className="pd-pill"
      lang={next}
      data-switch-locale={next}
      onClick={() => onLocaleChange(next)}
    >
      {localeNames[next]}
    </button>
  );
}

/** Interruptor visible "Animaciones", con los textos de la biblioteca. */
export function MotionSwitch({ locale }: { locale: Locale }) {
  const kit = getKitTranslator(locale);
  return (
    <MotionToggle
      className="pd-pill pd-motion"
      label={kit('motion.label')}
      on={kit('motion.on')}
      off={kit('motion.off')}
    />
  );
}

/** Iniciales de los protagonistas, para el monograma. */
export function initialsOf(view: EventView): string[] {
  return view.names
    .slice(0, 2)
    .map((name) => splitGraphemes(name.trim())[0]?.toLocaleUpperCase(view.locale) ?? '')
    .filter(Boolean);
}

/** Dónde está la luz del bajorrelieve cuando se mueve a toques. */
const LIGHTS = 4;

/**
 * El monograma en bajorrelieve, vivo: la luz sigue al puntero en escritorio y
 * al giroscopio en el teléfono (`Tilt`, solo en `cine`), con arrastre como
 * respaldo. La alternativa de un toque es el propio relieve: es un botón que
 * mueve la luz de esquina en esquina, en cualquier nivel de movimiento.
 */
export function Relief({ initials, label }: { initials: string[]; label: string }) {
  const [light, setLight] = useState(0);
  if (initials.length === 0) return null;
  return (
    <Tilt as="span" className="pd-relief" max={16} smoothing={0.12}>
      <button
        type="button"
        className="pd-relief-button"
        data-light={light}
        onClick={() => setLight((current) => (current + 1) % LIGHTS)}
      >
        <span className="mk-sr">{label}</span>
        <Monogram initials={initials} />
      </button>
    </Tilt>
  );
}

/** Tamaño de los nombres según su palabra más larga (las mayúsculas romanas son anchas). */
export function namesSize(names: readonly string[]): 'xl' | 'l' | 'm' | 's' {
  const longest = Math.max(
    0,
    ...names.flatMap((name) => name.split(/\s+/).map((word) => splitGraphemes(word).length)),
  );
  const words = names.reduce((total, name) => total + name.split(/\s+/).filter(Boolean).length, 0);
  if (words > 4) return 's';
  return longest <= 5 ? 'xl' : longest <= 8 ? 'l' : longest <= 12 ? 'm' : 's';
}

/**
 * Los nombres, en mayúsculas romanas.
 *
 * Están en el HTML desde el primer pintado. Con `run`, la luz los recorre de
 * izquierda a derecha (solo `clip-path` y opacidad); sin él se ven completos.
 * Los lectores de pantalla leen el título entero.
 */
export function Names({
  view,
  t,
  as: Tag = 'h1',
  run = false,
}: {
  view: EventView;
  t: Translator;
  as?: 'h1' | 'p';
  run?: boolean;
}) {
  const names = view.names.length === 2 ? view.names : [view.title];
  return (
    <Tag className="pd-names" data-size={namesSize(names)} data-run={run ? '' : undefined}>
      <span className="mk-sr">{view.title}</span>
      <span className="pd-names-visual" aria-hidden="true">
        {names.map((name, index) => (
          <Fragment key={index}>
            {index > 0 ? <span className="pd-amp">{t('common.and')}</span> : null}
            <span className="pd-name" style={{ '--i': index } as CSSProperties}>
              {name}
            </span>
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

/** Línea de la fecha: "sábado, 16 de octubre de 2027 · 5:00 p.m.". */
export function dateLine(view: EventView, data: EventData): string {
  const date = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `${date} · ${view.time(data.time)}`;
}

/** Cabecera de sección: el numeral romano, la regla y el título. */
export function SectionHead({
  numeral,
  title,
  intro,
}: {
  numeral?: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className="pd-head" data-pd-rise="">
      {numeral ? (
        <p className="pd-numeral" aria-hidden="true">
          {numeral}
        </p>
      ) : null}
      <h2 className="pd-h2">{title}</h2>
      {intro ? <p className="pd-lede">{intro}</p> : null}
    </header>
  );
}

/** Una sección de la página. `tone` la pinta como una franja de otra piedra. */
export function Section({
  id,
  className,
  tone,
  label,
  children,
}: {
  id: string;
  className?: string;
  tone?: 'soft' | 'ink';
  /** Nombre accesible, para las secciones sin título visible. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={`pd-${id}`}
      className={className ? `pd-section ${className}` : 'pd-section'}
      data-section={id}
      data-tone={tone}
      aria-label={label}
      tabIndex={-1}
    >
      {children}
    </section>
  );
}

export function Countdown({ view, t }: { view: EventView; t: Translator }) {
  const left = useCountdown(view.startsAtMs);
  if (left?.done) {
    return <p className="pd-count-done">{t('countdown.done')}</p>;
  }
  const units = [
    ['days', left ? String(left.days) : '--'],
    ['hours', left ? pad(left.hours) : '--'],
    ['minutes', left ? pad(left.minutes) : '--'],
    ['seconds', left ? pad(left.seconds) : '--'],
  ] as const;
  return (
    // El contador cambia cada segundo: no se anuncia a lectores de pantalla en cada tic.
    <dl className="pd-count" aria-label={t('countdown.title')}>
      {units.map(([unit, value]) => (
        <div key={unit}>
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Sedes del evento: una lápida por lugar, con su hora y su mapa. */
export function VenueList({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  return (
    <ul className="pd-venues">
      {data.venues.map((venue) => (
        <li key={venue.id} data-pd-rise="">
          <p className="pd-label">{t(`venues.${venue.kind}`)}</p>
          {venue.time ? <p className="pd-venue-time">{view.time(venue.time)}</p> : null}
          <h3 className="pd-h3">{venue.name}</h3>
          {venue.address ? <p className="pd-muted">{venue.address}</p> : null}
          {view.text(venue.note) ? <p className="pd-venue-note">{view.text(venue.note)}</p> : null}
          {venue.mapUrl ? (
            <a className="pd-link" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
              {t('venues.map')}
              <span className="mk-sr"> · {venue.name}</span>
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** Pie con el enlace discreto a la plataforma (solo llega a la invitación). */
export function Footer({
  branding,
  children,
}: {
  branding: { label: string; href: string } | undefined;
  children?: ReactNode;
}) {
  if (!branding && !children) return null;
  return (
    <footer className="pd-footer">
      {children}
      {branding ? (
        <a className="pd-brand" href={branding.href} target="_top">
          {branding.label}
        </a>
      ) : null}
    </footer>
  );
}

const WAKE_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];

/**
 * `true` cuando la pieza ya puede "despertar": al primer gesto del invitado
 * (tocar, mover el cursor, hacer scroll, una tecla) o, si no hace nada, a los
 * pocos segundos. Con `enabled` en `false` no despierta nunca.
 */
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
 * El nivel de movimiento que reciben la biblioteca y el movimiento propio de
 * Piedra. Vale `minimo` hasta que la pieza despierta (primer gesto o unos
 * segundos después de cargar):
 *
 * - al hidratar, la pieza todavía no sabe si el invitado pidió menos movimiento
 *   (se corrige enseguida), y así nadie descarga GSAP que no va a usar;
 * - lo decorativo no compite con la carga: la página se lee completa desde el
 *   primer pintado.
 *
 * El aspecto no cambia: `data-level` de la raíz lleva el nivel real desde el
 * primer pintado (por eso la nave ya reserva su alto). El interruptor
 * "Animaciones" tampoco: solo se toca `level`.
 */
export function useKitMotion(motion: MotionControl, delayMs = 9000): MotionControl {
  const awake = useAwake(motion.level !== 'minimo', delayMs);
  return useMemo(() => (awake ? motion : { ...motion, level: 'minimo' }), [awake, motion]);
}

/**
 * Movimiento con scroll de Piedra. Nunca corre en `minimo`.
 *
 * - `[data-pd-rise]` (bloques que se asientan) entran con CSS: un solo
 *   observador les pone `data-pd-in` al asomarse. Lo que ya está en pantalla al
 *   armar no se esconde.
 * - Solo en `cine`: `[data-pd-drift]` (el arco de la portada se queda atrás al
 *   bajar) y `[data-pd-niche]` (los cuadros de la historia, en tres capas).
 */
export function usePiedraMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: readonly unknown[],
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-pd-rise]'));
    const fold = window.innerHeight * 0.94;
    const waiting = items.filter((element) => {
      if (element.getBoundingClientRect().top >= fold) return true;
      element.dataset.pdIn = 'now';
      return false;
    });
    root.dataset.pdArmed = '';
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.pdIn = '';
          watcher.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    waiting.forEach((element) => watcher.observe(element));
    return () => {
      watcher.disconnect();
      delete root.dataset.pdArmed;
      items.forEach((element) => delete element.dataset.pdIn);
    };
    // Las dependencias las decide quien llama (idioma, apertura terminada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);

  useMotion(
    rootRef,
    level === 'cine',
    ({ gsap, root }) => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
      all('[data-pd-drift]').forEach((element) => {
        gsap.to(element, {
          yPercent: 10,
          ease: 'none',
          scrollTrigger: { trigger: element, start: 'top top', end: 'bottom top', scrub: true },
        });
      });
      // Cuadros en tres capas: el fondo, el sujeto y el marco se mueven a distinto paso.
      all('[data-pd-niche]').forEach((element) => {
        const subject = element.querySelector('.pd-niche-subject');
        const front = element.querySelector('.pd-niche-front');
        const scrollTrigger = {
          trigger: element,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.5,
        };
        if (subject) {
          gsap.fromTo(subject, { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger });
        }
        if (front) {
          gsap.fromTo(front, { yPercent: 14 }, { yPercent: -14, ease: 'none', scrollTrigger });
        }
      });
    },
    [level, ...deps],
  );
}

/**
 * `true` un instante después de montar. Los módulos de la biblioteca que piden
 * GSAP al montarse (`Curtain`) se montan después de esa espera, cuando la pieza
 * ya sabe el nivel real del invitado.
 */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return settled;
}

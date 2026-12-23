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

import { TideMark, WaveEdge } from './art';
import { lightFor, lightVars, skyAt } from './tide';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten las piezas de Marea. Nada aquí lleva texto fijo: todo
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
      className="mr-pill"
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
      className="mr-pill mr-motion"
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

/**
 * La luz de la pieza según la hora del evento: variables CSS y fase
 * (`data-light`) para la raíz. Con la misma paleta, una boda al mediodía se ve
 * más blanca y una al atardecer, dorada.
 */
export function lightProps(data: EventData) {
  const light = lightFor(data.time);
  return { 'data-light': light.phase, style: lightVars(light) as CSSProperties };
}

/**
 * Los nombres, escritos en la arena.
 *
 * Están en el HTML desde el primer pintado. Con `run`, cada palabra se "escribe"
 * de izquierda a derecha (solo `clip-path`), como trazada con el dedo; sin él
 * se ven completos. Los lectores de pantalla leen el título entero.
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
  const longest = Math.max(...names.map((name) => splitGraphemes(name).length));
  const size = longest <= 7 ? 'xl' : longest <= 11 ? 'l' : longest <= 18 ? 'm' : 's';
  let position = 0;
  return (
    <Tag className="mr-names" data-size={size} data-run={run ? '' : undefined}>
      <span className="mk-sr">{view.title}</span>
      <span className="mr-names-visual" aria-hidden="true">
        {names.map((name, nameIndex) => (
          <Fragment key={nameIndex}>
            {nameIndex > 0 ? <span className="mr-amp">{t('common.and')}</span> : null}
            <span className="mr-name">
              {name
                .split(/\s+/)
                .filter(Boolean)
                .map((word, wordIndex) => (
                  <Fragment key={wordIndex}>
                    {wordIndex > 0 ? ' ' : null}
                    <span className="mr-word" style={{ '--i': position++ } as CSSProperties}>
                      {word}
                    </span>
                  </Fragment>
                ))}
            </span>
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

/** Línea de la fecha: "sábado, 6 de marzo de 2027 · 5:30 p.m.". */
export function dateLine(view: EventView, data: EventData): string {
  const date = view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `${date} · ${view.time(data.time)}`;
}

/** Cabecera de sección: la olita, el número y el título. */
export function SectionHead({
  number,
  title,
  intro,
}: {
  number?: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className="mr-head" data-mr-rise="">
      <p className="mr-head-mark" aria-hidden="true">
        <TideMark />
        {number ? <span>{number}</span> : null}
      </p>
      <h2 className="mr-h2">{title}</h2>
      {intro ? <p className="mr-lede">{intro}</p> : null}
    </header>
  );
}

/**
 * Una sección de la página. `tone="soft"` y `tone="ink"` la pintan como una
 * franja de color que llega con su canto de agua.
 */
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
      id={`mr-${id}`}
      className={className ? `mr-section ${className}` : 'mr-section'}
      data-section={id}
      data-tone={tone}
      aria-label={label}
      tabIndex={-1}
    >
      {tone ? <WaveEdge seed={id.length} className="mr-section-edge" /> : null}
      {children}
    </section>
  );
}

export function Countdown({ view, t }: { view: EventView; t: Translator }) {
  const left = useCountdown(view.startsAtMs);
  if (left?.done) {
    return <p className="mr-count-done">{t('countdown.done')}</p>;
  }
  const units = [
    ['days', left ? String(left.days) : '--'],
    ['hours', left ? pad(left.hours) : '--'],
    ['minutes', left ? pad(left.minutes) : '--'],
    ['seconds', left ? pad(left.seconds) : '--'],
  ] as const;
  return (
    // El contador cambia cada segundo: no se anuncia a lectores de pantalla en cada tic.
    <dl className="mr-count" aria-label={t('countdown.title')}>
      {units.map(([unit, value]) => (
        <div key={unit}>
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Sedes del evento: una tarjeta por lugar, con su hora y su mapa. */
export function VenueList({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  return (
    <ul className="mr-venues">
      {data.venues.map((venue) => (
        <li key={venue.id} data-mr-rise="">
          <p className="mr-label">{t(`venues.${venue.kind}`)}</p>
          {venue.time ? <p className="mr-venue-time">{view.time(venue.time)}</p> : null}
          <h3 className="mr-h3">{venue.name}</h3>
          {venue.address ? <p className="mr-muted">{venue.address}</p> : null}
          {view.text(venue.note) ? <p className="mr-venue-note">{view.text(venue.note)}</p> : null}
          {venue.mapUrl ? (
            <a className="mr-link" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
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
    <footer className="mr-footer">
      {children}
      {branding ? (
        <a className="mr-brand" href={branding.href} target="_top">
          {branding.label}
        </a>
      ) : null}
    </footer>
  );
}

const WAKE_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];

/**
 * `true` cuando la costa ya puede "despertar": al primer gesto del invitado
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
 * Marea. Vale `minimo` hasta que la costa despierta (primer gesto o unos
 * segundos después de cargar):
 *
 * - al hidratar, la pieza todavía no sabe si el invitado pidió menos movimiento
 *   (se corrige enseguida), y así nadie descarga GSAP ni monta un lienzo que no
 *   va a usar;
 * - lo decorativo (el mar, la panorámica, las entradas) no compite con la
 *   carga: la página se lee completa desde el primer pintado.
 *
 * El aspecto no cambia: `data-level` de la raíz lleva el nivel real desde el
 * primer pintado. El interruptor "Animaciones" tampoco: solo se toca `level`.
 */
export function useKitMotion(motion: MotionControl, delayMs = 9000): MotionControl {
  const awake = useAwake(motion.level !== 'minimo', delayMs);
  return useMemo(() => (awake ? motion : { ...motion, level: 'minimo' }), [awake, motion]);
}

/**
 * Movimiento con scroll de Marea. Nunca corre en `minimo`.
 *
 * - `[data-mr-rise]` (bloques que suben con la marea) y `.mr-section-edge`
 *   (los cantos de agua que llegan) entran con CSS: un solo observador les pone
 *   `data-mr-in` al asomarse. Lo que ya está en pantalla al armar no se esconde.
 * - `[data-mr-pano]` (la panorámica) recorre la costa y pasa del día a la noche
 *   con el scroll: GSAP escribe el avance en variables CSS. En `suave` el cielo
 *   cambia pero la costa no se desplaza (lo decide el CSS).
 * - Solo en `cine`: `[data-mr-drift]` (los nombres se van despacio al bajar).
 */
export function useMareaMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: readonly unknown[],
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>('[data-mr-rise], .mr-section-edge'),
    );
    const fold = window.innerHeight * 0.94;
    const waiting = items.filter((element) => {
      if (element.getBoundingClientRect().top >= fold) return true;
      element.dataset.mrIn = 'now';
      return false;
    });
    root.dataset.mrArmed = '';
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.mrIn = '';
          watcher.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    waiting.forEach((element) => watcher.observe(element));
    return () => {
      watcher.disconnect();
      delete root.dataset.mrArmed;
      items.forEach((element) => delete element.dataset.mrIn);
    };
    // Las dependencias las decide quien llama (idioma, apertura terminada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);

  useMotion(
    rootRef,
    level !== 'minimo',
    ({ gsap, ScrollTrigger, root }) => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

      const panoramas = all('[data-mr-pano]');
      const clear = () => {
        for (const element of panoramas) {
          for (const name of ['--mr-pan', '--mr-sunset', '--mr-night', '--mr-sunfall']) {
            element.style.removeProperty(name);
          }
        }
      };
      panoramas.forEach((element) => {
        const paint = (progress: number) => {
          const sky = skyAt(progress);
          element.style.setProperty('--mr-pan', String(sky.pan));
          element.style.setProperty('--mr-sunset', String(sky.sunset));
          element.style.setProperty('--mr-night', String(sky.night));
          element.style.setProperty('--mr-sunfall', String(sky.sun));
        };
        const trigger = ScrollTrigger.create({
          trigger: element,
          start: 'top 82%',
          end: 'bottom 22%',
          scrub: level === 'cine' ? 0.6 : true,
          onUpdate: (self) => paint(self.progress),
        });
        paint(trigger.progress);
      });

      if (level !== 'cine') return clear;
      all('[data-mr-drift]').forEach((element) => {
        gsap.to(element, {
          yPercent: -14,
          ease: 'none',
          scrollTrigger: { trigger: element, start: 'top 18%', end: 'bottom top', scrub: true },
        });
      });
      return clear;
    },
    [level, ...deps],
  );
}

/**
 * `true` un instante después de montar. Los módulos de la biblioteca que piden
 * GSAP al montarse (`Curtain`, `MediaFrame` en modo miniatura) se montan
 * después de esa espera, cuando la pieza ya sabe el nivel real del invitado.
 */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return settled;
}

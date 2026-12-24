'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';

import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import { pad, useCountdown } from '../_runtime';
import { Curtain, type CurtainHandle } from '../_runtime/motion-kit/Curtain';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle } from '../_runtime/motion-kit/MotionLevel';
import { Particles, type ParticlesHandle } from '../_runtime/motion-kit/Particles';

import { CapStill } from './art';
import { classYearOf } from './toss.logic';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten la invitación, la página del evento y el álbum de
 * Promoción. Nada lleva texto fijo: todo sale de `messages/*.json`, de los
 * textos de la biblioteca o de los datos del evento.
 */

// ── Quién se gradúa ─────────────────────────────────────────────────────────

export interface GraduateInfo {
  /** Nombre como se lee en grande: "Valentina" o "Ana & Leo". */
  name: string;
  lastName: string;
  /** Nombre con el título que estrena: "Lic. Valentina". Sin tratamiento, el nombre solo. */
  titled: string;
  /** Generación, ya con el formato del idioma (sin separador de miles). */
  year: string;
  school: string;
  degree: string;
}

export function graduateOf(data: EventData, view: EventView, t: Translator): GraduateInfo {
  const [first, second] = view.names;
  const name = first && second ? `${first} ${t('common.and')} ${second}` : first || view.title;
  const honorific = second ? '' : view.text(data.graduation.honorific);
  return {
    name,
    lastName: second ? '' : (data.protagonists[0]?.lastName ?? ''),
    titled: honorific ? t('common.titled', { honorific, name }) : name,
    year: view.number(classYearOf(data), { useGrouping: false }),
    school: data.graduation.school ?? '',
    degree: view.text(data.graduation.degree),
  };
}

/** Letras de la palabra más larga: de eso depende el tamaño del nombre gigante. */
const longestWord = (text: string) =>
  Math.max(1, ...text.split(/\s+/).map((word) => Array.from(word).length));

interface GraduateProps {
  info: GraduateInfo;
  as?: 'h1' | 'p';
  className?: string;
}

/**
 * El nombre en letras gigantes y, debajo, los apellidos. El tamaño se ajusta a
 * la palabra más larga (`--pr-len`), así un nombre largo nunca se desborda.
 */
export function Graduate({ info, as = 'h1', className }: GraduateProps) {
  const Tag = as as 'h1';
  return (
    <Tag
      className={className ? `pr-name ${className}` : 'pr-name'}
      style={{ '--pr-len': Math.max(5, longestWord(info.name)) } as CSSProperties}
    >
      <span className="pr-name__first">{info.name}</span>
      {info.lastName ? (
        <>
          {' '}
          <span className="pr-name__last">{info.lastName}</span>
        </>
      ) : null}
    </Tag>
  );
}

/**
 * El año de la generación, enorme y en contorno, detrás de la portada. En
 * celular va en dos renglones ("20" / "27"); en escritorio, en uno. Decorativo:
 * el año ya se lee en "Generación 2027".
 */
export function BigYear({ year }: { year: string }) {
  return (
    <p className="pr-hero__year" aria-hidden="true">
      <span>{year.slice(0, -2)}</span>
      <span>{year.slice(-2)}</span>
    </p>
  );
}

// ── Confeti ─────────────────────────────────────────────────────────────────

export interface ConfettiHandle {
  /** Ráfaga desde un punto de la ventana (en píxeles). */
  burst: (clientX: number, clientY: number) => void;
}

const CONFETTI_COLORS = ['var(--pr-accent)', 'var(--pr-paper)', 'var(--pr-second)'] as const;

/** Cuánto vive el lienzo después de la última ráfaga (el confeti dura menos de 3 s). */
const CONFETTI_LIFE_MS = 4200;

/**
 * Capa fija de confeti: decorativa y sin toques. El lienzo solo existe mientras
 * hay confeti en el aire: se monta con la ráfaga (el birrete en lo más alto, la
 * confirmación) y se retira al caer el último papel, para no gastar cuadros.
 * En `minimo` y en modo ligero (`on` en `false`) nunca hay lienzo.
 */
export function Confetti({ on, ref }: { on: boolean; ref?: Ref<ConfettiHandle> }) {
  const particles = useRef<ParticlesHandle>(null);
  const pending = useRef<{ x: number; y: number }[]>([]);
  const timer = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(false);

  const flush = useCallback(() => {
    const canvas = particles.current;
    // Sin lienzo todavía, las ráfagas esperan a que se monte.
    if (!canvas) return;
    for (const point of pending.current.splice(0)) canvas.burst(point.x, point.y);
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      burst: (clientX, clientY) => {
        if (!on) return;
        pending.current.push({ x: clientX / window.innerWidth, y: clientY / window.innerHeight });
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setActive(false), CONFETTI_LIFE_MS);
        setActive(true);
        // Si el lienzo ya estaba, sale de inmediato; si no, al montarse (efecto de abajo).
        flush();
      },
    }),
    [on, flush],
  );

  // El lienzo recién montado ya tiene su motor: aquí salen las ráfagas pendientes.
  // (Un instante después: en desarrollo React monta dos veces y el primer motor se descarta.)
  useEffect(() => {
    if (!active) return;
    const wait = window.setTimeout(flush, 40);
    return () => window.clearTimeout(wait);
  }, [active, flush]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className="pr-confetti" aria-hidden="true">
      {on && active ? (
        <Particles ref={particles} kind="confetti" count={0} colors={CONFETTI_COLORS} />
      ) : null}
    </div>
  );
}

// ── Transición propia: barrido diagonal ─────────────────────────────────────

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** El barrido para pasar de una pieza a otra y para cambiar de idioma. */
export function useSweep() {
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
        // El barrido se queda puesto mientras llega la otra pieza.
        await wait(900);
      });
    },
    [play],
  );

  return { ref, play, follow };
}

/** La cortina en sí. Va una vez por pieza, con el `ref` de `useSweep`. */
export function Sweep({ ref }: { ref: Ref<CurtainHandle> }) {
  return (
    <Curtain ref={ref} variant="diagonal" duration={0.56} className="pr-sweep">
      <CapStill className="pr-sweep__cap" />
    </Curtain>
  );
}

// ── Controles fijos: idioma, animaciones y sonido ───────────────────────────

interface ControlsProps {
  data: EventData;
  locale: Locale;
  onLocaleChange: ((locale: Locale) => void) | undefined;
  /** Cambia de idioma detrás del barrido. */
  play: (onCovered?: () => void | Promise<void>) => Promise<void>;
  label: string;
  children?: ReactNode;
}

export function Controls({ data, locale, onLocaleChange, play, label, children }: ControlsProps) {
  const kit = getKitTranslator(locale);
  const next = locales.find(
    (candidate) => candidate !== locale && data.locales.includes(candidate),
  );
  return (
    <div className="pr-controls" role="group" aria-label={label}>
      {onLocaleChange && next ? (
        <button
          type="button"
          className="pr-controls__lang"
          lang={next}
          data-switch-locale={next}
          onClick={() => void play(() => onLocaleChange(next))}
        >
          {localeNames[next]}
        </button>
      ) : null}
      <MotionToggle
        className="pr-controls__motion"
        label={kit('motion.label')}
        on={kit('motion.on')}
        off={kit('motion.off')}
      />
      {children}
    </div>
  );
}

// ── Cinta de letras ─────────────────────────────────────────────────────────

/**
 * Cinta que corre de lado a lado con palabras del evento. Decorativa: lo que
 * dice ya está en el contenido. En `minimo` se queda quieta.
 */
export function Marquee({ words }: { words: readonly string[] }) {
  const shown = words.filter(Boolean);
  if (shown.length === 0) return null;
  // Dos mitades iguales: la animación recorre una y vuelve a empezar sin corte.
  const half = Array.from({ length: 4 }, () => shown).flat();
  return (
    <div className="pr-marquee" aria-hidden="true">
      <div className="pr-marquee__track">
        {[0, 1].map((copy) => (
          <p key={copy}>
            {half.map((word, index) => (
              <span key={index}>{word}</span>
            ))}
          </p>
        ))}
      </div>
    </div>
  );
}

// ── Secciones ──────────────────────────────────────────────────────────────

interface SectionProps {
  id: string;
  /** Número de la sección, ya con formato ("01"). */
  number?: string;
  title?: string;
  lead?: string;
  className?: string;
  children: ReactNode;
}

/** Una sección con su número, su título (que entra con un barrido diagonal) y su contenido. */
export function Section({ id, number, title, lead, className, children }: SectionProps) {
  const headingId = `pr-${id}-title`;
  return (
    <section
      id={`pr-${id}`}
      className={className ? `pr-section ${className}` : 'pr-section'}
      data-section={id}
      aria-labelledby={title ? headingId : undefined}
    >
      {title ? (
        <header className="pr-section__head">
          {number ? (
            <p className="pr-section__no" aria-hidden="true">
              {number}
            </p>
          ) : null}
          <h2 id={headingId} className="pr-title" data-wipe="">
            {title}
          </h2>
          {lead ? <p className="pr-label">{lead}</p> : null}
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
      <p className="pr-big" data-rise="">
        {t('countdown.today')}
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
    <dl className="pr-count" aria-label={t('countdown.title')} data-rise="">
      {units.map(([unit, value]) => (
        <div key={unit} className="pr-count__unit">
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Los lugares del día, uno por tarjeta. */
export function Venues({
  data,
  view,
  t,
  number,
}: {
  data: EventData;
  view: EventView;
  t: Translator;
  number?: string;
}) {
  if (data.venues.length === 0) return null;
  const note = view.text(data.sections.venues.note);
  return (
    <Section
      id="venues"
      number={number}
      title={view.text(data.sections.venues.heading) || t('venues.title')}
    >
      <ol className="pr-venues">
        {data.venues.map((venue) => (
          <li key={venue.id} className="pr-card pr-venue" data-rise="">
            <p className="pr-label">{t(`venues.${venue.kind}`)}</p>
            <h3 className="pr-venue__name">{venue.name}</h3>
            {venue.time ? <p className="pr-venue__time">{view.time(venue.time)}</p> : null}
            {venue.address ? <p className="pr-venue__address">{venue.address}</p> : null}
            {view.text(venue.note) ? <p className="pr-small">{view.text(venue.note)}</p> : null}
            {venue.mapUrl ? (
              <a
                className="pr-link"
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
      {note ? (
        <p className="pr-text" data-rise="">
          {note}
        </p>
      ) : null}
    </Section>
  );
}

/** Fecha y hora del evento como se acostumbra en el idioma. */
export function eventDateLine(view: EventView, data: EventData, t: Translator): string {
  return t('hero.at', {
    date: view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    time: view.time(data.time),
  });
}

/** Numerador de secciones: "01", "02"… solo para las que de verdad se pintan. */
export function sectionCounter(view: EventView): () => string {
  let count = 0;
  return () => {
    count += 1;
    return view.number(count, { minimumIntegerDigits: 2 });
  };
}

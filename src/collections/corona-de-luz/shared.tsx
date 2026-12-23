'use client';

import {
  useCallback,
  useImperativeHandle,
  useRef,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';

import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { MessageVars, Translator } from '../_contract/text';
import { pad, useCountdown } from '../_runtime';
import { Curtain, type CurtainHandle } from '../_runtime/motion-kit/Curtain';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle, useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { Particles, type ParticlesHandle } from '../_runtime/motion-kit/Particles';

import { CrownStill, Glint } from './art';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten la invitación, la página del evento y el álbum de
 * Corona de Luz. Nada lleva texto fijo: todo sale de `messages/*.json`, de los
 * textos de la biblioteca o de los datos del evento.
 */

// ── Lo que se festeja: XV años o Sweet 16 ───────────────────────────────────

export type Occasion = 'quince' | 'sweet16';

export const occasionOf = (data: Pick<EventData, 'type'>): Occasion =>
  data.type === 'sweet16' ? 'sweet16' : 'quince';

/** Textos fijos que nombran el festejo (`occasion.quince.*` / `occasion.sweet16.*`). */
export const occasionText =
  (t: Translator, occasion: Occasion) =>
  (key: string, vars?: MessageVars): string =>
    t(`occasion.${occasion}.${key}`, vars);

// ── El salón de noche: fondo fijo con polvo de luz ──────────────────────────

export interface BackdropHandle {
  /** Ráfaga de destellos desde un punto de la ventana (en píxeles). */
  burst: (clientX: number, clientY: number) => void;
}

const DUST_COLORS = ['var(--cdl-glow)', 'var(--cdl-gold)'] as const;

/**
 * Fondo de toda la pieza: decorativo y sin toques. En `cine` y `suave` flota un
 * polvo de luz muy leve; en `minimo` y en modo ligero no hay lienzo.
 */
export function Backdrop({
  lite,
  awake,
  ref,
}: {
  lite: boolean;
  awake: boolean;
  ref?: Ref<BackdropHandle>;
}) {
  const particles = useRef<ParticlesHandle>(null);
  useImperativeHandle(
    ref,
    () => ({
      burst: (clientX, clientY) =>
        particles.current?.burst(clientX / window.innerWidth, clientY / window.innerHeight),
    }),
    [],
  );
  return (
    <div className="cdl-backdrop" aria-hidden="true">
      {lite || !awake ? null : (
        <Particles
          ref={particles}
          kind="stars"
          count={54}
          colors={DUST_COLORS}
          className="cdl-backdrop__dust"
        />
      )}
    </div>
  );
}

// ── Transición propia: un brillo que barre la pantalla ──────────────────────

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** El brillo para pasar de una pieza a otra y para cambiar de idioma. */
export function useShine() {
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
        // El brillo se queda puesto mientras llega la otra pieza.
        await wait(900);
      });
    },
    [play],
  );

  return { ref, play, follow };
}

/** La cortina en sí. Va una vez por pieza, con el `ref` de `useShine`. */
export function Shine({ ref }: { ref: Ref<CurtainHandle> }) {
  return (
    <Curtain ref={ref} variant="diagonal" duration={0.62} className="cdl-shine">
      <CrownStill className="cdl-shine__crown" />
    </Curtain>
  );
}

// ── Controles fijos: idioma, animaciones y sonido ───────────────────────────

interface ControlsProps {
  data: EventData;
  locale: Locale;
  onLocaleChange: ((locale: Locale) => void) | undefined;
  /** Cambia de idioma detrás del brillo. */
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
    <div className="cdl-controls" role="group" aria-label={label}>
      {onLocaleChange && next ? (
        <button
          type="button"
          className="cdl-controls__lang"
          lang={next}
          data-switch-locale={next}
          onClick={() => void play(() => onLocaleChange(next))}
        >
          {localeNames[next]}
        </button>
      ) : null}
      <MotionToggle
        className="cdl-controls__motion"
        label={kit('motion.label')}
        on={kit('motion.on')}
        off={kit('motion.off')}
      />
      {children}
    </div>
  );
}

// ── El nombre de la festejada ───────────────────────────────────────────────

interface HonoreeProps {
  data: EventData;
  view: EventView;
  and: string;
  as?: 'h1' | 'p';
  className?: string;
}

/**
 * El nombre en grande y, debajo, los apellidos. Con dos protagonistas (la
 * colección puesta en otro tipo de evento) van los dos nombres con su "&".
 */
export function Honoree({ data, view, and, as = 'h1', className }: HonoreeProps) {
  const [first, second] = view.names;
  const name = first && second ? `${first} ${and} ${second}` : first || view.title;
  const lastName = second ? '' : (data.protagonists[0]?.lastName ?? '');
  const longest = Math.max(...name.split(/\s+/).map((word) => word.length));
  const size = name.length > 22 ? 'long' : name.length > 11 || longest > 9 ? 'medium' : 'short';
  const Tag = as as 'h1';
  return (
    <Tag className={className ? `cdl-name ${className}` : 'cdl-name'} data-size={size}>
      <span className="cdl-name__first">{name}</span>
      {lastName ? (
        <>
          {' '}
          <span className="cdl-name__last">{lastName}</span>
        </>
      ) : null}
    </Tag>
  );
}

// ── Secciones ──────────────────────────────────────────────────────────────

interface SectionProps {
  id: string;
  title?: string;
  lead?: string;
  className?: string;
  children: ReactNode;
}

/** Una sección con su destello, su título (que barre un brillo al entrar) y su contenido. */
export function Section({ id, title, lead, className, children }: SectionProps) {
  const headingId = `cdl-${id}-title`;
  return (
    <section
      className={className ? `cdl-section ${className}` : 'cdl-section'}
      data-section={id}
      aria-labelledby={title ? headingId : undefined}
    >
      {title ? (
        <header className="cdl-section__head">
          <Glint />
          {lead ? <p className="cdl-label">{lead}</p> : null}
          <h2 id={headingId} className="cdl-title" data-shine="">
            {title}
          </h2>
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function Countdown({
  view,
  t,
  title,
  done,
}: {
  view: EventView;
  t: Translator;
  title: string;
  done: string;
}) {
  const left = useCountdown(view.startsAtMs);
  if (left?.done) {
    return (
      <p className="cdl-big" data-rise="">
        {done}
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
    <dl className="cdl-count" aria-label={title} data-rise="">
      {units.map(([unit, value]) => (
        <div key={unit} className="cdl-count__unit">
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Los lugares de la noche, uno por tarjeta. */
export function Venues({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  if (data.venues.length === 0) return null;
  const note = view.text(data.sections.venues.note);
  return (
    <Section
      id="venues"
      title={view.text(data.sections.venues.heading) || t('venues.title')}
      lead={t('venues.lead')}
    >
      <ol className="cdl-venues">
        {data.venues.map((venue) => (
          <li key={venue.id} className="cdl-card cdl-venue" data-rise="">
            <p className="cdl-label">{t(`venues.${venue.kind}`)}</p>
            <h3 className="cdl-venue__name">{venue.name}</h3>
            {venue.time ? <p className="cdl-venue__time">{view.time(venue.time)}</p> : null}
            {venue.address ? <p className="cdl-venue__address">{venue.address}</p> : null}
            {view.text(venue.note) ? <p className="cdl-small">{view.text(venue.note)}</p> : null}
            {venue.mapUrl ? (
              <a
                className="cdl-link"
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
        <p className="cdl-text cdl-text--center" data-rise="">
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

/** `true` si el nivel deja mover cosas (todo menos `minimo`). */
export const useMoves = () => useMotionLevel() !== 'minimo';

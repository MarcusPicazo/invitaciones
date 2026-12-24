'use client';

import {
  useCallback,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';

import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { MessageVars, Translator } from '../_contract/text';
import { pad, splitGraphemes, useCountdown } from '../_runtime';
import { Curtain, type CurtainHandle } from '../_runtime/motion-kit/Curtain';
import { Cursor } from '../_runtime/motion-kit/Magnetic';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle } from '../_runtime/motion-kit/MotionLevel';

import { Neon } from './art';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten la invitación, la página del evento y el álbum de Neón
 * Dulce. Nada lleva texto fijo: todo sale de `messages/*.json`, de los textos
 * de la biblioteca o de los datos del evento.
 */

// ── Lo que se festeja: Sweet 16 o XV años ───────────────────────────────────

export type Occasion = 'sweet16' | 'quince';

export const occasionOf = (data: Pick<EventData, 'type'>): Occasion =>
  data.type === 'quince' ? 'quince' : 'sweet16';

/** Textos fijos que nombran el festejo (`occasion.sweet16.*` / `occasion.quince.*`). */
export const occasionText =
  (t: Translator, occasion: Occasion) =>
  (key: string, vars?: MessageVars): string =>
    t(`occasion.${occasion}.${key}`, vars);

// ── La noche: fondo fijo con resplandores, y el halo del cursor ─────────────

/**
 * Fondo de toda la pieza: decorativo, quieto y sin toques. El halo que sigue al
 * cursor solo existe con puntero fino y en nivel `cine` (lo decide `Cursor`).
 */
export function Backdrop() {
  return (
    <>
      <div className="nd-backdrop" aria-hidden="true" />
      <Cursor className="nd-halo" smoothing={0.16} />
    </>
  );
}

// ── Transición propia: apagón y encendido ───────────────────────────────────

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** El apagón para pasar de una pieza a otra y para cambiar de idioma. */
export function useBlackout() {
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
        // La pantalla se queda a oscuras mientras llega la otra pieza.
        await wait(900);
      });
    },
    [play],
  );

  return { ref, play, follow };
}

/**
 * La cortina en sí. Va una vez por pieza, con el `ref` de `useBlackout`. La
 * biblioteca solo funde el negro (su modo más simple); el parpadeo del apagón
 * y del encendido lo pone `theme.css`, y con movimiento mínimo queda el fundido.
 */
export function Blackout({ ref }: { ref: Ref<CurtainHandle> }) {
  return (
    <Curtain ref={ref} level="minimo" className="nd-blackout">
      <Neon name="spark" className="nd-blackout__sign" />
    </Curtain>
  );
}

// ── Controles fijos: idioma, animaciones y sonido ───────────────────────────

interface ControlsProps {
  data: EventData;
  locale: Locale;
  onLocaleChange: ((locale: Locale) => void) | undefined;
  /** Cambia de idioma detrás del apagón. */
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
    <div className="nd-controls" role="group" aria-label={label}>
      {onLocaleChange && next ? (
        <button
          type="button"
          className="nd-controls__lang"
          lang={next}
          data-switch-locale={next}
          onClick={() => void play(() => onLocaleChange(next))}
        >
          {localeNames[next]}
        </button>
      ) : null}
      <MotionToggle
        className="nd-controls__motion"
        label={kit('motion.label')}
        on={kit('motion.on')}
        off={kit('motion.off')}
      />
      {children}
    </div>
  );
}

// ── El nombre en tubos de neón ──────────────────────────────────────────────

interface NeonNameProps {
  data: EventData;
  view: EventView;
  and: string;
  as?: 'h1' | 'p';
  className?: string;
}

/**
 * El nombre de la festejada, letra por letra: cada letra es un tubo (`.nd-tube`)
 * con su versión apagada (el contorno) y su versión encendida (`.nd-tube__lit`),
 * que es la que parpadea en la apertura. Los lectores de pantalla leen el
 * nombre completo. `--nd-len` (la palabra más larga) ajusta el tamaño para que
 * ningún nombre se desborde.
 */
export function NeonName({ data, view, and, as = 'h1', className }: NeonNameProps) {
  const [first, second] = view.names;
  const name = first && second ? `${first} ${and} ${second}` : first || view.title;
  const lastName = second ? '' : (data.protagonists[0]?.lastName ?? '');
  const words = name.split(/\s+/).filter(Boolean);
  const longest = Math.max(1, ...words.map((word) => splitGraphemes(word).length));
  const Tag = as as 'h1';
  return (
    <Tag
      className={className ? `nd-name ${className}` : 'nd-name'}
      style={{ '--nd-len': Math.max(longest, 5), '--nd-words': words.length } as CSSProperties}
    >
      <span className="mk-sr">{name}</span>
      <span className="nd-name__tubes" aria-hidden="true">
        {words.map((word, wordIndex) => (
          <span key={wordIndex} className="nd-name__word">
            {splitGraphemes(word).map((char, charIndex) => (
              <span key={charIndex} className="nd-tube" data-c={char}>
                <span className="nd-tube__lit">{char}</span>
              </span>
            ))}
          </span>
        ))}
      </span>
      {lastName ? <span className="nd-name__last">{lastName}</span> : null}
    </Tag>
  );
}

// ── Marquesina ──────────────────────────────────────────────────────────────

/**
 * Una marquesina que corre sola. Es decorativa (repite datos que ya están en
 * la página), así que no se anuncia. Con movimiento mínimo se queda quieta.
 */
export function Marquee({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const row = items.filter(Boolean);
  if (row.length === 0) return null;
  const copies = Math.max(2, Math.ceil(8 / row.length));
  return (
    <div className="nd-marquee" aria-hidden="true" data-reverse={reverse ? '' : undefined}>
      <div className="nd-marquee__track">
        {[0, 1].map((group) => (
          <span key={group} className="nd-marquee__group">
            {Array.from({ length: copies }, (_, copy) =>
              row.map((text, index) => (
                <span key={`${copy}-${index}`} className="nd-marquee__item">
                  {text}
                </span>
              )),
            )}
          </span>
        ))}
      </div>
    </div>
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

/** Una sección con su rótulo, su título subrayado en neón y su contenido. */
export function Section({ id, title, lead, className, children }: SectionProps) {
  const headingId = `nd-${id}-title`;
  return (
    <section
      className={className ? `nd-section ${className}` : 'nd-section'}
      data-section={id}
      aria-labelledby={title ? headingId : undefined}
    >
      {title ? (
        <header className="nd-section__head" data-rise="">
          {lead ? <p className="nd-label">{lead}</p> : null}
          <h2 id={headingId} className="nd-title">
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
      <p className="nd-big" data-rise="">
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
    <dl className="nd-count" aria-label={title} data-rise="">
      {units.map(([unit, value]) => (
        <div key={unit} className="nd-count__unit">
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
      <ol className="nd-venues">
        {data.venues.map((venue) => (
          <li key={venue.id} className="nd-card nd-venue" data-rise="">
            <p className="nd-label">{t(`venues.${venue.kind}`)}</p>
            <h3 className="nd-venue__name">{venue.name}</h3>
            {venue.time ? <p className="nd-venue__time">{view.time(venue.time)}</p> : null}
            {venue.address ? <p className="nd-venue__address">{venue.address}</p> : null}
            {view.text(venue.note) ? <p className="nd-small">{view.text(venue.note)}</p> : null}
            {venue.mapUrl ? (
              <a
                className="nd-link"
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
        <p className="nd-text nd-text--center" data-rise="">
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

/** Lo que corre en las marquesinas: el festejo, el nombre, la fecha y el lugar. */
export function marqueeItems(
  view: EventView,
  data: EventData,
  occasion: string,
  and: string,
): string[] {
  return [
    occasion,
    view.names.join(` ${and} `) || view.title,
    view.date({ day: 'numeric', month: 'long' }),
    view.text(data.place),
  ];
}

'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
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
import type { Translator } from '../_contract/text';
import { pad, useCountdown } from '../_runtime';
import { Curtain, type CurtainHandle, type CurtainMask } from '../_runtime/motion-kit/Curtain';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle, useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { Particles, type ParticlesHandle } from '../_runtime/motion-kit/Particles';
import { useTilt } from '../_runtime/motion-kit/Tilt';

import { Foliage, Lantern, Sprig } from './art';
import { leafOutline } from './foliage';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten la invitación, la página del evento y el álbum de
 * Jardín Nocturno. Nada lleva texto fijo: todo sale de `messages/*.json`, de
 * los textos de la biblioteca o de los datos del evento.
 */

// ── El jardín: fondo fijo con cinco capas, luz y luciérnagas ────────────────

export interface GardenHandle {
  /** Ráfaga de luciérnagas desde un punto de la ventana (en píxeles). */
  burst: (clientX: number, clientY: number) => void;
}

const FIREFLY_COLORS = ['var(--jn-glow)', 'var(--jn-gold)'] as const;

/**
 * Fondo de toda la pieza. Es decorativo (`aria-hidden`) y no recibe toques: las
 * luciérnagas escuchan el dedo desde la ventana, huyen y vuelven a su lugar.
 * En nivel `cine` las capas siguen también la inclinación del teléfono (o el
 * mouse). En modo ligero y en `minimo` no hay lienzo.
 */
export function Garden({
  lite,
  awake,
  ref,
}: {
  lite: boolean;
  /** `false`: el jardín espera quieto (sin lienzo ni vaivén) hasta que toque. */
  awake: boolean;
  ref?: Ref<GardenHandle>;
}) {
  const level = useMotionLevel();
  const gardenRef = useRef<HTMLDivElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const particles = useRef<ParticlesHandle>(null);
  useTilt(gardenRef, { max: 16, smoothing: 0.08, disabled: lite || !awake });

  useImperativeHandle(
    ref,
    () => ({
      burst: (clientX, clientY) =>
        particles.current?.burst(clientX / window.innerWidth, clientY / window.innerHeight),
    }),
    [],
  );

  // Donde se toca, el jardín se ilumina un momento (y las luciérnagas se apartan).
  useEffect(() => {
    const bloom = bloomRef.current;
    if (!bloom || !awake || level === 'minimo' || lite || typeof bloom.animate !== 'function')
      return;
    const onDown = (event: PointerEvent) => {
      const at = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      bloom.animate(
        [
          { opacity: 0, transform: `${at} scale(0.35)` },
          { opacity: 0.5, transform: `${at} scale(0.8)`, offset: 0.22 },
          { opacity: 0, transform: `${at} scale(1.25)` },
        ],
        { duration: level === 'cine' ? 1500 : 900, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      );
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, [awake, level, lite]);

  return (
    <div
      ref={gardenRef}
      className="jn-garden"
      data-awake={awake ? '' : undefined}
      aria-hidden="true"
    >
      <div className="jn-garden__glow" />
      <Foliage />
      {lite || !awake ? null : (
        <Particles
          ref={particles}
          kind="fireflies"
          count={42}
          colors={FIREFLY_COLORS}
          interactive
          className="jn-garden__flies"
        />
      )}
      <div ref={bloomRef} className="jn-garden__bloom" />
    </div>
  );
}

// ── Transición propia: cortina con forma de hoja ────────────────────────────

const LEAF_MASK: CurtainMask = { kind: 'shape', points: leafOutline(14) };

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * Cortina de hoja para pasar de una pieza a otra y para cambiar de idioma: una
 * hoja crece hasta tapar la pantalla, se hace el cambio y se abre como hueco.
 */
export function useLeafCurtain() {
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
        // La hoja se queda puesta mientras llega la otra pieza.
        await wait(900);
      });
    },
    [play],
  );

  return { ref, play, follow };
}

/** La cortina en sí. Va una vez por pieza, con el `ref` de `useLeafCurtain`. */
export function LeafCurtain({ ref }: { ref: Ref<CurtainHandle> }) {
  return (
    <Curtain ref={ref} variant="mask" mask={LEAF_MASK} duration={0.7} className="jn-curtain">
      <Sprig />
    </Curtain>
  );
}

// ── Controles fijos: idioma, animaciones y sonido ───────────────────────────

interface ControlsProps {
  data: EventData;
  locale: Locale;
  onLocaleChange: ((locale: Locale) => void) | undefined;
  /** Cambia de idioma detrás de la cortina de hoja. */
  play: (onCovered?: () => void | Promise<void>) => Promise<void>;
  label: string;
  children?: ReactNode;
}

/**
 * Barra discreta arriba a la derecha. El botón de idioma solo aparece si el
 * evento tiene más de un idioma; el interruptor "Animaciones" siempre.
 */
export function Controls({ data, locale, onLocaleChange, play, label, children }: ControlsProps) {
  const kit = getKitTranslator(locale);
  const next = locales.find(
    (candidate) => candidate !== locale && data.locales.includes(candidate),
  );
  return (
    <div className="jn-controls" role="group" aria-label={label}>
      {onLocaleChange && next ? (
        <button
          type="button"
          className="jn-controls__lang"
          lang={next}
          data-switch-locale={next}
          onClick={() => void play(() => onLocaleChange(next))}
        >
          {localeNames[next]}
        </button>
      ) : null}
      <MotionToggle
        className="jn-controls__motion"
        label={kit('motion.label')}
        on={kit('motion.on')}
        off={kit('motion.off')}
      />
      {children}
    </div>
  );
}

// ── Nombres ────────────────────────────────────────────────────────────────

/** Renglones del título: con dos protagonistas, un nombre por renglón y el "&" en medio. */
export function nameLines(view: EventView, and: string): { text: string; amp?: boolean }[] {
  const [first, second] = view.names;
  if (first && second && view.names.length === 2) {
    return [{ text: first }, { text: and, amp: true }, { text: second }];
  }
  return [{ text: view.title || first || '' }];
}

interface NamesProps {
  view: EventView;
  and: string;
  as?: 'h1' | 'p';
  className?: string;
  ref?: Ref<HTMLHeadingElement>;
}

/**
 * Los nombres de la pareja. En la invitación, la apertura los "escribe" con una
 * luciérnaga: mueve `--jn-write` de 0 a 1 y cada renglón se descubre a su turno.
 */
export function Names({ view, and, as = 'h1', className, ref }: NamesProps) {
  const lines = nameLines(view, and);
  const longest = Math.max(...lines.map((line) => line.text.length));
  const Tag = as as 'h1';
  return (
    <Tag
      ref={ref}
      className={className ? `jn-names ${className}` : 'jn-names'}
      data-size={longest > 22 ? 'long' : longest > 11 ? 'medium' : 'short'}
      style={{ '--n': lines.length } as CSSProperties}
    >
      {lines.map((line, index) => (
        <span
          key={index}
          className={line.amp ? 'jn-names__line jn-names__line--amp' : 'jn-names__line'}
          style={{ '--i': index } as CSSProperties}
        >
          <span className="jn-names__ink">{line.text}</span>
          <span className="jn-names__pen" aria-hidden="true" />{' '}
        </span>
      ))}
    </Tag>
  );
}

// ── Secciones ──────────────────────────────────────────────────────────────

interface SectionProps {
  /** Id de la sección (el de `sections` del manifiesto en la página del evento). */
  id: string;
  title?: string;
  lead?: string;
  className?: string;
  children: ReactNode;
}

/** Una sección con su ramita, su título y su contenido. */
export function Section({ id, title, lead, className, children }: SectionProps) {
  const headingId = `jn-${id}-title`;
  return (
    <section
      className={className ? `jn-section ${className}` : 'jn-section'}
      data-section={id}
      aria-labelledby={title ? headingId : undefined}
    >
      {title ? (
        <header className="jn-section__head">
          <Sprig />
          {lead ? (
            <p className="jn-label" data-rise="">
              {lead}
            </p>
          ) : null}
          <h2 id={headingId} className="jn-title">
            <span data-lift="">{title}</span>
          </h2>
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
      <p className="jn-count-done" data-rise="">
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
    <dl className="jn-count" aria-label={t('countdown.title')} data-rise="">
      {units.map(([unit, value]) => (
        <div key={unit} className="jn-count__unit">
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** El recorrido de la noche: cada lugar es un farol sobre el sendero. */
export function Venues({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  if (data.venues.length === 0) return null;
  const note = view.text(data.sections.venues.note);
  return (
    <Section
      id="venues"
      title={view.text(data.sections.venues.heading) || t('venues.title')}
      lead={t('venues.lead')}
    >
      <ol className="jn-path">
        {data.venues.map((venue) => (
          <li key={venue.id} className="jn-stop" data-rise="">
            <Lantern />
            <div className="jn-stop__body">
              <p className="jn-label">{t(`venues.${venue.kind}`)}</p>
              <h3 className="jn-stop__name">{venue.name}</h3>
              {venue.time ? <p className="jn-stop__time">{view.time(venue.time)}</p> : null}
              {venue.address ? <p className="jn-stop__address">{venue.address}</p> : null}
              {view.text(venue.note) ? (
                <p className="jn-stop__note">{view.text(venue.note)}</p>
              ) : null}
              {venue.mapUrl ? (
                <a
                  className="jn-link"
                  href={venue.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('venues.mapOf', { name: venue.name })}
                >
                  {t('venues.map')}
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {note ? (
        <p className="jn-text jn-text--center" data-rise="">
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

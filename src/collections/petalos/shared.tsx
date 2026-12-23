import {
  Fragment,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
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
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle, type MotionControl } from '../_runtime/motion-kit/MotionLevel';
import { Particles, type ParticlesHandle } from '../_runtime/motion-kit/Particles';

import { Sprig } from './art';
import { showerPetals } from './petals';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten las piezas de Pétalos. Nada aquí lleva texto fijo: todo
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
      className="pt-pill"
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
      className="pt-pill pt-motion"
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
 * Los nombres, grandes y centrados, uno sobre otro con el "&" en medio. Se
 * ven desde el primer pintado; el tamaño se ajusta al nombre más largo.
 */
export function Names({
  view,
  t,
  as: Tag = 'h1',
}: {
  view: EventView;
  t: Translator;
  as?: 'h1' | 'p';
}) {
  const names = view.names.length === 2 ? view.names : [view.title];
  const longest = Math.max(...names.map((name) => splitGraphemes(name).length));
  const size = longest <= 7 ? 'xl' : longest <= 11 ? 'l' : longest <= 18 ? 'm' : 's';
  return (
    <Tag className="pt-names" data-size={size}>
      {names.map((name, index) => (
        <Fragment key={index}>
          {index > 0 ? <span className="pt-amp"> {t('common.and')} </span> : null}
          <span className="pt-name">{name}</span>
        </Fragment>
      ))}
    </Tag>
  );
}

/** Cabecera de sección: ramito que se abre, título y, si hay, una entrada. */
export function SectionHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="pt-head">
      <Sprig />
      <h2 className="pt-h2" data-pt-rise="">
        {title}
      </h2>
      {intro ? (
        <p className="pt-lede" data-pt-rise="">
          {intro}
        </p>
      ) : null}
    </header>
  );
}

export function Countdown({ view, t }: { view: EventView; t: Translator }) {
  const left = useCountdown(view.startsAtMs);
  if (left?.done) {
    return <p className="pt-count-done">{t('countdown.done')}</p>;
  }
  const units = [
    ['days', left ? String(left.days) : '--'],
    ['hours', left ? pad(left.hours) : '--'],
    ['minutes', left ? pad(left.minutes) : '--'],
    ['seconds', left ? pad(left.seconds) : '--'],
  ] as const;
  return (
    // El contador cambia cada segundo: no se anuncia a lectores de pantalla en cada tic.
    <dl className="pt-count" aria-label={t('countdown.title')}>
      {units.map(([unit, value]) => (
        <div key={unit}>
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Sedes del evento: una tarjeta con forma de ventana de arco por lugar. */
export function VenueList({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  return (
    <ul className="pt-venues" data-count={Math.min(data.venues.length, 3)}>
      {data.venues.map((venue) => (
        <li key={venue.id} className="pt-arch" data-pt-rise="">
          <p className="pt-label">{t(`venues.${venue.kind}`)}</p>
          {venue.time ? <p className="pt-venue-time">{view.time(venue.time)}</p> : null}
          <h3 className="pt-h3">{venue.name}</h3>
          {venue.address ? <p className="pt-muted">{venue.address}</p> : null}
          {view.text(venue.note) ? <p className="pt-venue-note">{view.text(venue.note)}</p> : null}
          {venue.mapUrl ? (
            <a className="pt-link" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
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
    <footer className="pt-footer">
      {children}
      {branding ? (
        <a className="pt-brand" href={branding.href} target="_top">
          {branding.label}
        </a>
      ) : null}
    </footer>
  );
}

const WAKE_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];

/**
 * `true` cuando el jardín ya puede "despertar": al primer gesto del invitado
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
 * Pétalos. Vale `minimo` hasta que la pieza despierta (primer gesto o unos
 * segundos después de cargar):
 *
 * - al hidratar, la pieza todavía no sabe si el invitado pidió menos movimiento
 *   (se corrige enseguida), y así nadie descarga GSAP ni monta un lienzo que no
 *   va a usar;
 * - lo decorativo (los pétalos, las entradas) no compite con la carga: la
 *   página se lee completa desde el primer pintado.
 *
 * El aspecto no cambia: `data-level` de la raíz lleva el nivel real desde el
 * servidor, y de él cuelga el CSS.
 */
export function useKitMotion(motion: MotionControl, delayMs = 3200): MotionControl {
  const awake = useAwake(motion.level !== 'minimo', delayMs);
  return useMemo(() => (awake ? motion : { ...motion, level: 'minimo' }), [awake, motion]);
}

/** Tonos de los pétalos que vuelan: los mismos de la flor. */
const PETAL_COLORS = ['var(--pt-petal-1)', 'var(--pt-petal-2)', 'var(--pt-petal-0)'] as const;

export interface PetalAirHandle {
  /** Ráfaga de pétalos desde un punto de la ventana (en píxeles). */
  burst: (clientX: number, clientY: number) => void;
}

/**
 * Los pétalos que caen sobre toda la pieza y se apartan del dedo. Es un lienzo
 * fijo que no recibe toques. Quien lo monta decide cuándo (nunca en `minimo`
 * ni en modo ligero).
 */
export function PetalAir({ count = 30, ref }: { count?: number; ref?: Ref<PetalAirHandle> }) {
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
    <div className="pt-air" aria-hidden="true">
      <Particles ref={particles} kind="petals" count={count} colors={PETAL_COLORS} interactive />
    </div>
  );
}

/**
 * La lluvia de pétalos al confirmar asistencia: pétalos que caen desde arriba
 * de la pantalla, cada uno con su ritmo (solo `transform` y `opacity`, en
 * CSS). Se retira sola al terminar.
 */
export function Shower({ count, onEnd }: { count: number; onEnd: () => void }) {
  const petals = useMemo(() => showerPetals(count), [count]);
  useEffect(() => {
    const longest = Math.max(...petals.map((petal) => petal.delay + petal.duration), 0);
    const timer = window.setTimeout(onEnd, longest * 1000 + 200);
    return () => window.clearTimeout(timer);
    // `onEnd` solo se usa al terminar: no reinicia la lluvia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [petals]);
  return (
    <div className="pt-shower" aria-hidden="true">
      {petals.map((petal, index) => (
        <span
          key={index}
          data-tone={petal.tone}
          style={
            {
              left: `${petal.left}%`,
              width: `${petal.size}px`,
              '--delay': `${petal.delay}s`,
              '--time': `${petal.duration}s`,
              '--drift': `${petal.drift}vw`,
              '--spin': `${petal.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

/**
 * Movimiento con scroll de Pétalos. Nunca corre en `minimo`.
 *
 * - `[data-pt-rise]` (bloques que suben) y `.pt-sprig` (ramitos que se abren)
 *   entran con CSS: un solo observador les pone `data-pt-in` al asomarse. Lo
 *   que ya está en pantalla al armar no se esconde.
 * - Solo en `cine`, con GSAP (llega después del primer pintado):
 *   `[data-pt-scrub]` la portada fijada, donde el scroll abre la flor
 *   (escribe `--pt-bloom`); `[data-pt-grow]` los tallos que crecen al bajar; y
 *   `[data-pt-drift]` lo que se mueve un poco más despacio que la página.
 */
export function usePetalosMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: readonly unknown[],
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const items = Array.from(root.querySelectorAll<HTMLElement>('[data-pt-rise], .pt-sprig'));
    const fold = window.innerHeight * 0.94;
    const waiting = items.filter((element) => {
      if (element.getBoundingClientRect().top >= fold) return true;
      element.dataset.ptIn = 'now';
      return false;
    });
    root.dataset.ptArmed = '';
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.ptIn = '';
          watcher.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    waiting.forEach((element) => watcher.observe(element));
    return () => {
      watcher.disconnect();
      delete root.dataset.ptArmed;
      items.forEach((element) => delete element.dataset.ptIn);
    };
    // Las dependencias las decide quien llama (idioma, apertura terminada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);

  useMotion(
    rootRef,
    level === 'cine',
    ({ gsap, root }) => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);

      all('[data-pt-scrub]').forEach((element) => {
        gsap.fromTo(
          element,
          { '--pt-bloom': 0.3 },
          {
            '--pt-bloom': 1,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      all('[data-pt-grow]').forEach((element) => {
        gsap.fromTo(
          element,
          { scaleY: 0.04 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: { trigger: element, start: 'top 80%', end: 'bottom 60%', scrub: 0.4 },
          },
        );
      });

      all('[data-pt-drift]').forEach((element) => {
        const depth = Number(element.dataset.ptDrift) || 12;
        gsap.fromTo(
          element,
          { yPercent: depth },
          {
            yPercent: -depth,
            ease: 'none',
            scrollTrigger: {
              trigger: element,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    },
    [level, ...deps],
  );
}

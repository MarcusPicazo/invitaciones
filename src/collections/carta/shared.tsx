import { useEffect, useState, type ReactNode, type RefObject } from 'react';

import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import { pad, splitGraphemes, useCountdown, useMotion } from '../_runtime';
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle } from '../_runtime/motion-kit/MotionLevel';

import { Flourish } from './art';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten las piezas de Carta. Nada aquí lleva texto fijo: todo
 * sale de `messages/*.json`, de la biblioteca de movimiento o de los datos.
 */

interface LanguageButtonProps {
  data: EventData;
  locale: Locale;
  onLocaleChange: ((locale: Locale) => void) | undefined;
  className?: string;
}

/** Botón de idioma. Solo aparece si el evento tiene más de un idioma activo. */
export function LanguageButton({ data, locale, onLocaleChange, className }: LanguageButtonProps) {
  const next = locales.find(
    (candidate) => candidate !== locale && data.locales.includes(candidate),
  );
  if (!onLocaleChange || !next) return null;
  return (
    <button
      type="button"
      className={className ? `ca-pill ${className}` : 'ca-pill'}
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
      className="ca-pill ca-motion"
      label={kit('motion.label')}
      on={kit('motion.on')}
      off={kit('motion.off')}
    />
  );
}

/** Iniciales de los protagonistas, para el monograma del sello. */
export function initialsOf(view: EventView): string[] {
  return view.names
    .slice(0, 2)
    .map((name) => splitGraphemes(name.trim())[0]?.toLocaleUpperCase(view.locale) ?? '')
    .filter(Boolean);
}

/** Los nombres de la pareja como se pintan: dos renglones, o el título si no son dos. */
export function namesOf(view: EventView): string[] {
  return view.names.length === 2 ? view.names : [view.title];
}

/** Tamaño de los nombres según el más largo (`xl` a `s`). */
export function nameSize(names: string[]): 'xl' | 'l' | 'm' | 's' {
  const longest = Math.max(...names.map((name) => splitGraphemes(name).length));
  return longest <= 7 ? 'xl' : longest <= 11 ? 'l' : longest <= 18 ? 'm' : 's';
}

/**
 * Los nombres, en caligrafía, con su rúbrica. Se leen desde el primer pintado;
 * `written` solo decide cuándo se dibuja la rúbrica de tinta.
 */
export function Names({
  view,
  t,
  as: Tag = 'h1',
  decorative = false,
}: {
  view: EventView;
  t: Translator;
  as?: 'h1' | 'p';
  /** Copia pintada (la carta de la apertura): no se anuncia a lectores de pantalla. */
  decorative?: boolean;
}) {
  const names = namesOf(view);
  return (
    <Tag className="ca-names" data-size={nameSize(names)} aria-hidden={decorative || undefined}>
      {decorative ? null : <span className="mk-sr">{view.title}</span>}
      <span className="ca-names-visual" aria-hidden="true">
        {names.map((name, index) => (
          <span key={index} className="ca-name">
            {index > 0 ? <span className="ca-amp">{t('common.and')} </span> : null}
            {name}
          </span>
        ))}
      </span>
    </Tag>
  );
}

/** Fecha en cifras, en el orden del idioma: "10 · 09 · 27" / "09 · 10 · 27". */
export function numericDate(view: EventView): string {
  return view
    .date({ day: '2-digit', month: '2-digit', year: '2-digit' })
    .split(/\D+/)
    .filter(Boolean)
    .join(' · ');
}

/** Cabecera de página: etiqueta, título y rúbrica de tinta. */
export function PageHead({
  label,
  title,
  intro,
}: {
  label?: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className="ca-head">
      {label ? (
        <p className="ca-label" aria-hidden="true">
          {label}
        </p>
      ) : null}
      <h2 className="ca-h2">{title}</h2>
      <Flourish />
      {intro ? (
        <p className="ca-lede" data-ca-rise="">
          {intro}
        </p>
      ) : null}
    </header>
  );
}

export function Countdown({ view, t }: { view: EventView; t: Translator }) {
  const left = useCountdown(view.startsAtMs);
  if (left?.done) {
    return <p className="ca-count-done">{t('countdown.done')}</p>;
  }
  const units = [
    ['days', left ? String(left.days) : '--'],
    ['hours', left ? pad(left.hours) : '--'],
    ['minutes', left ? pad(left.minutes) : '--'],
    ['seconds', left ? pad(left.seconds) : '--'],
  ] as const;
  return (
    // El contador cambia cada segundo: no se anuncia a lectores de pantalla en cada tic.
    <dl className="ca-count" aria-label={t('countdown.title')}>
      {units.map(([unit, value]) => (
        <div key={unit}>
          <dd>{value}</dd>
          <dt>{t(`countdown.${unit}`)}</dt>
        </div>
      ))}
    </dl>
  );
}

/** Sedes del evento: una tarjeta de dirección por lugar, con su hora y su mapa. */
export function VenueList({ data, view, t }: { data: EventData; view: EventView; t: Translator }) {
  return (
    <ul className="ca-venues">
      {data.venues.map((venue) => (
        <li key={venue.id} data-ca-rise="">
          <p className="ca-label">
            {t(`venues.${venue.kind}`)}
            {venue.time ? <span className="ca-venue-time"> · {view.time(venue.time)}</span> : null}
          </p>
          <h3 className="ca-h3">{venue.name}</h3>
          {venue.address ? <p className="ca-muted">{venue.address}</p> : null}
          {view.text(venue.note) ? <p className="ca-venue-note">{view.text(venue.note)}</p> : null}
          {venue.mapUrl ? (
            <a className="ca-link" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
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
    <footer className="ca-footer">
      {children}
      {branding ? (
        <a className="ca-brand" href={branding.href} target="_top">
          {branding.label}
        </a>
      ) : null}
    </footer>
  );
}

/**
 * `true` un instante después de montar. Al hidratar, el primer render todavía no
 * sabe si el invitado pidió menos movimiento (se corrige enseguida); los módulos
 * de la biblioteca que piden GSAP al montarse (`Curtain`) se montan después de
 * esa espera, para que nadie que no lo va a usar lo descargue.
 */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return settled;
}

/** Dónde empieza y dónde termina el giro de una hoja: el canto de abajo, en alto de ventana. */
const TURN_START = 0.74;
const TURN_END = 0.08;
/** Grados que gira la hoja antes de perderse sobre la espiral. */
const TURN_DEGREES = 84;

/**
 * Movimiento con scroll de Carta. Nunca corre en `minimo`.
 *
 * - `[data-ca-rise]` (renglones que se asientan), `.ca-ink` (rúbricas que se
 *   dibujan) y `.ca-polaroid` (fotos que caen sobre la hoja) entran con CSS: un
 *   solo observador les pone `data-ca-in` al asomarse. Lo que ya está en
 *   pantalla al armar no se esconde.
 * - Solo en `cine`, con GSAP (llega después del primer pintado):
 *   `[data-ca-leaf]` las hojas del cuaderno, que giran sobre la espiral al
 *   terminar de leerse y dejan ver la siguiente, y `[data-ca-arc]` el velo frío
 *   de la historia, que se va conforme avanza.
 */
export function useCartaMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: readonly unknown[],
  /** `turn: false` si la pieza no tiene hojas que giren: así no pide GSAP. */
  { turn = true }: { turn?: boolean } = {},
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>('[data-ca-rise], .ca-ink, .ca-polaroid'),
    );
    // El primer aviso del observador dice qué está ya en pantalla: eso no se
    // esconde. Solo entonces se arma el resto. (No se mide nada a mano: las
    // secciones lejanas ni siquiera tienen su diseño calculado todavía.)
    let armed = false;
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.caIn = armed ? '' : 'now';
          watcher.unobserve(entry.target);
        }
        if (!armed) {
          armed = true;
          root.dataset.caArmed = '';
        }
      },
      { rootMargin: '0px 0px -6% 0px' },
    );
    items.forEach((element) => watcher.observe(element));
    return () => {
      watcher.disconnect();
      delete root.dataset.caArmed;
      items.forEach((element) => delete element.dataset.caIn);
    };
    // Las dependencias las decide quien llama (idioma, apertura terminada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);

  useMotion(
    rootRef,
    turn && level === 'cine',
    ({ gsap, ScrollTrigger, root }) => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
      const inOut = gsap.parseEase('power2.inOut');

      // El giro de página. Cada hoja (`.ca-sheet`) queda sujeta a la espiral y
      // gira sobre ella mientras la siguiente sube por debajo. Se mide la
      // sección (que no se transforma) y se mueve la hoja de adentro.
      const leaves = all('[data-ca-leaf]');
      leaves.forEach((leaf, index) => {
        const next = leaves[index + 1];
        const sheet = leaf.querySelector<HTMLElement>('.ca-sheet');
        if (!next || !sheet) return;
        const shade = sheet.querySelector<HTMLElement>('.ca-sheet-shade');
        const cast = sheet.querySelector<HTMLElement>('.ca-sheet-cast');
        let height = leaf.offsetHeight;
        const paint = (progress: number) => {
          sheet.style.willChange = progress > 0 && progress < 1 ? 'transform' : '';
          if (progress <= 0) {
            sheet.style.transform = '';
            sheet.style.opacity = '';
            if (shade) shade.style.opacity = '';
            if (cast) cast.style.opacity = '';
            return;
          }
          const viewport = window.innerHeight;
          const hinge = Math.max(0, height - TURN_START * viewport);
          const travel = (TURN_START - TURN_END) * viewport * progress;
          const angle = inOut(progress) * TURN_DEGREES;
          sheet.style.transformOrigin = `50% ${hinge.toFixed(1)}px`;
          sheet.style.transform = `translate3d(0, ${travel.toFixed(1)}px, 0) perspective(2600px) rotateX(${angle.toFixed(2)}deg)`;
          sheet.style.opacity = progress > 0.9 ? ((1 - progress) / 0.1).toFixed(3) : '';
          if (shade) shade.style.opacity = (progress * 0.6).toFixed(3);
          if (cast) cast.style.opacity = Math.min(1, progress * 3).toFixed(3);
        };
        ScrollTrigger.create({
          trigger: leaf,
          start: `bottom ${TURN_START * 100}%`,
          end: `bottom ${TURN_END * 100}%`,
          onRefresh: (self) => {
            height = leaf.offsetHeight;
            paint(self.progress);
          },
          onUpdate: (self) => paint(self.progress),
        });
      });

      // El arco de color de la historia: el velo frío se retira al avanzar.
      all('[data-ca-arc]').forEach((veil) => {
        gsap.fromTo(
          veil,
          { opacity: 1 },
          {
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: veil.parentElement,
              start: 'top 60%',
              end: 'bottom 80%',
              scrub: true,
            },
          },
        );
      });

      // Las hojas lejanas se pintan al acercarse y entonces toman su alto real:
      // los giros se vuelven a medir.
      let timer = 0;
      const resized = new ResizeObserver(() => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
      });
      const notebook = root.querySelector('.ca-notebook');
      if (notebook) resized.observe(notebook);

      return () => {
        window.clearTimeout(timer);
        resized.disconnect();
        leaves.forEach((leaf) => {
          const sheet = leaf.querySelector<HTMLElement>('.ca-sheet');
          sheet?.style.removeProperty('transform');
          sheet?.style.removeProperty('transform-origin');
          sheet?.style.removeProperty('opacity');
          sheet?.style.removeProperty('will-change');
          leaf
            .querySelectorAll<HTMLElement>('.ca-sheet-shade, .ca-sheet-cast')
            .forEach((element) => element.style.removeProperty('opacity'));
        });
      };
    },
    [level, turn, ...deps],
  );
}

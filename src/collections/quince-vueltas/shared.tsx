'use client';

import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';

import { locales, type Locale } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { BrandingContext } from '../_contract/types';
import { Chars, splitGraphemes } from '../_runtime';

import { estimateFit, measureFit } from './fit';
import {
  createGiro,
  readPalette,
  RING_COUNT,
  ringShape,
  STILL_SPIN,
  STILL_TIME,
  type Giro,
  type GiroOptions,
} from './giro';

/**
 * Partes que comparten la invitación y la página del evento de Quince Vueltas.
 * Nada aquí lleva texto fijo: todo sale de `messages/*.json` o de los datos.
 */

// ── Fechas y horas ──────────────────────────────────────────────────────────

/** Fecha en números con el orden del idioma y el separador del diseño: "12 · 06 · 2027". */
export function dottedDate(view: EventView, separator: string, year: 'numeric' | '2-digit') {
  return view
    .date({ day: '2-digit', month: '2-digit', year })
    .split(/\D+/)
    .filter(Boolean)
    .join(separator);
}

/** Hora separada de su "p.m." para pintarlos con tamaños distintos. */
export function clockParts(view: EventView, clock: string): { hour: string; period: string } {
  const [hour = '', ...rest] = view.time(clock).split(/\s+/u);
  return { hour, period: rest.join(' ') };
}

// ── Texto ───────────────────────────────────────────────────────────────────

/**
 * Título letra por letra. La parte entre `*asteriscos*` va en cursiva y con el
 * color de acento. Los lectores de pantalla lo leen completo.
 */
export function TitleChars({ text, accent = true }: { text: string; accent?: boolean }) {
  const parts = text.split(/\*([^*]+)\*/g);
  let index = 0;
  return parts.map((part, position) => {
    const clean = part.trim();
    if (!clean) return null;
    const start = index;
    index += splitGraphemes(clean.replace(/\s+/g, '')).length;
    const emphasis = position % 2 === 1;
    return (
      <Fragment key={position}>
        {start > 0 ? ' ' : null}
        <span className={emphasis ? (accent ? 'qv-it qv-ac' : 'qv-it') : undefined}>
          <Chars text={clean} startIndex={start} />
        </span>
      </Fragment>
    );
  });
}

/** Párrafo palabra por palabra: se enciende al bajar. */
export function Words({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return words.map((word, index) => (
    <Fragment key={index}>
      {index > 0 ? ' ' : null}
      <span className="qv-w">{word}</span>
    </Fragment>
  ));
}

/**
 * Texto de la colección con variables en negritas: `"de mis padres, {parents}"`.
 * Recibe la plantilla sin reemplazar y los valores; nada se interpreta como HTML.
 */
export function Rich({ template, values }: { template: string; values: Record<string, string> }) {
  return template
    .split(/\{(\w+)\}/g)
    .map((part, index) => (index % 2 === 1 ? <b key={index}>{values[part] ?? ''}</b> : part));
}

/** Lista en el idioma: "Mariana Méndez y Rodrigo Ríos". */
export function joinNames(names: readonly string[], locale: Locale): string {
  if (typeof Intl.ListFormat !== 'function') return names.join(', ');
  return new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' }).format(names);
}

interface FitTextProps {
  /** El texto que se ajusta (para estimar su ancho antes de medir). */
  text: string;
  /** Fracción del ancho disponible que debe ocupar el renglón más largo. */
  ratio: number;
  /** Tamaño máximo en píxeles. */
  max: number;
  maxLines?: number;
  family?: 'display' | 'label';
  className?: string;
  repel?: boolean;
  /** Contenido ya separado en `[data-word]` (por ejemplo `<Chars>`). Si falta, se pinta `text`. */
  children?: ReactNode;
}

const roundFit = (value: number) => Math.floor(value * 10000) / 10000;

/**
 * Texto que llena el ancho de su contenedor (que debe tener
 * `container-type: inline-size`). El primer pintado usa una estimación; al
 * montar se mide el texto real y se afina. Nunca se desborda.
 */
export function FitText({
  text,
  ratio,
  max,
  maxLines = 1,
  family = 'display',
  className,
  repel,
  children,
}: FitTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const estimate = estimateFit(text, family, maxLines);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let alive = true;
    const apply = () => {
      if (!alive) return;
      const plan = measureFit(element, maxLines);
      if (!plan) return;
      element.style.setProperty('--qv-fit', String(roundFit(ratio / plan.width)));
      element.dataset.lines = String(plan.lines);
    };
    // Se mide en el siguiente cuadro, nunca en el acto: medir obliga al navegador a
    // recalcular estilos, y hacerlo dentro de la hidratación alargaba esa tarea.
    // Varias peticiones seguidas (montaje, fuentes listas) dan una sola medida.
    let frame = 0;
    const schedule = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(apply);
    };
    schedule();
    // Las fuentes cambian el ancho del texto cuando terminan de cargar.
    const fonts = document.fonts;
    void fonts?.ready.then(() => {
      if (alive) schedule();
    });
    fonts?.addEventListener?.('loadingdone', schedule);
    return () => {
      alive = false;
      window.cancelAnimationFrame(frame);
      fonts?.removeEventListener?.('loadingdone', schedule);
    };
  }, [text, ratio, maxLines]);

  return (
    <span
      ref={ref}
      className={className ? `qv-fit ${className}` : 'qv-fit'}
      data-lines={estimate.lines}
      data-repel={repel ? '' : undefined}
      style={
        {
          '--qv-fit': roundFit(ratio / estimate.width),
          '--qv-fit-max': `${max}px`,
        } as CSSProperties
      }
    >
      {children ?? <span data-word="">{text}</span>}
    </span>
  );
}

// ── Anillos ─────────────────────────────────────────────────────────────────

export type RingsOptions = Omit<GiroOptions, 'palette' | 'onFrame'> & {
  /** Variables CSS de color, del centro al borde. */
  colors: readonly string[];
};

interface RingsProps {
  options: RingsOptions;
  /** `true`: lienzo animado. `false`: solo la pose estática (movimiento reducido o modo ligero). */
  live: boolean;
  /** Se llama cuando el lienzo enciende (o con `null` si no hay contexto 2D). */
  onReady?: (giro: Giro | null) => void;
  giroRef?: RefObject<Giro | null>;
}

const round = (value: number) => Math.round(value * 10000) / 10000;

/**
 * Los anillos (quince o dieciséis, según `options.count`). Siempre pinta una
 * versión estática en SVG (visible sin JavaScript, con movimiento reducido y en
 * modo ligero). Con `live`, un lienzo la reemplaza: los anillos giran, se
 * arrastran y aceleran con un clic.
 */
export function Rings({ options, live, onReady, giroRef }: RingsProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    if (!live || !box || !canvas) return;
    const { colors, ...rest } = options;
    const giro = createGiro(canvas, { ...rest, palette: readPalette(canvas, colors) });
    if (giroRef) giroRef.current = giro;
    if (giro) box.dataset.live = 'true';
    onReady?.(giro);
    return () => {
      giro?.destroy();
      if (giroRef) giroRef.current = null;
      delete box.dataset.live;
    };
  }, [live, options, onReady, giroRef]);

  const energy = options.energy ?? 0.32;
  const lineWidth = options.lineWidth ?? 1.5;
  const stops = options.colors;
  const count = options.count ?? RING_COUNT;

  return (
    <div
      ref={boxRef}
      className="qv-rings"
      style={
        {
          '--qv-r-fill': options.fill ?? 0.46,
          '--qv-r-fill-h': options.fillH ?? 0.4,
          '--qv-r-cx': options.cx ?? 0.5,
          '--qv-r-cy': options.cy ?? 0.5,
        } as CSSProperties
      }
    >
      <svg className="qv-rings-still" viewBox="-1 -1 2 2" fill="none" aria-hidden="true">
        {Array.from({ length: count }, (_, index) => {
          const shape = ringShape(index, count, energy, STILL_TIME, STILL_SPIN);
          const position = shape.f * (stops.length - 1);
          const from = Math.min(stops.length - 2, Math.floor(position));
          const mix = Math.round((position - from) * 100);
          const outer = index === count - 1;
          const width = outer ? lineWidth * 2.2 : lineWidth;
          const beadX = round(shape.rx * Math.cos(shape.bead));
          const beadY = round(shape.ry * Math.sin(shape.bead));
          return (
            <g
              key={index}
              transform={`rotate(${round((shape.rot * 180) / Math.PI)})`}
              style={{
                stroke: `color-mix(in srgb, var(${stops[from + 1]}) ${mix}%, var(${stops[from]}))`,
              }}
            >
              <ellipse
                rx={round(shape.rx)}
                ry={round(shape.ry)}
                strokeWidth={width}
                vectorEffect="non-scaling-stroke"
              />
              {options.beads === false ? null : (
                <path
                  d={`M${beadX} ${beadY}h0.0001`}
                  strokeWidth={(outer ? lineWidth * 4.2 : lineWidth * 2.1) * 2}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              )}
            </g>
          );
        })}
      </svg>
      {live ? <canvas ref={canvasRef} className="qv-giro" aria-hidden="true" /> : null}
    </div>
  );
}

// ── Encabezado ──────────────────────────────────────────────────────────────

/** Emblema: un anillo, una órbita y su cuenta. */
export function Mark() {
  return (
    <svg className="qv-mark" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <circle cx="13" cy="13" r="11.5" strokeWidth="1.5" className="qv-mark-a" />
      <ellipse
        cx="13"
        cy="13"
        rx="11.5"
        ry="5"
        strokeWidth="1.5"
        transform="rotate(-28 13 13)"
        className="qv-mark-b"
      />
      <circle cx="13" cy="13" r="2.4" className="qv-mark-c" />
    </svg>
  );
}

interface LanguageSwitchProps {
  data: EventData;
  locale: Locale;
  t: Translator;
  onLocaleChange: ((locale: Locale) => void) | undefined;
}

/**
 * Idioma: una pastilla que se desliza entre un botón por idioma. Solo aparece
 * si el evento tiene más de uno. El nombre accesible de cada botón empieza con
 * el código que se ve ("EN · English") y el idioma en uso va marcado con
 * `aria-pressed`. Los demás llevan `data-switch-locale` (lo usan las pruebas).
 */
export function LanguageSwitch({ data, locale, t, onLocaleChange }: LanguageSwitchProps) {
  const options = locales.filter((candidate) => data.locales.includes(candidate));
  const current = options.indexOf(locale);
  if (!onLocaleChange || options.length < 2 || current < 0) return null;
  return (
    <div
      className="qv-lang"
      role="group"
      aria-label={t('common.language')}
      style={{ '--qv-lang-n': options.length, '--qv-lang-i': current } as CSSProperties}
    >
      {options.map((option) => {
        const on = option === locale;
        return (
          <button
            key={option}
            type="button"
            lang={option}
            aria-pressed={on}
            aria-label={`${option.toUpperCase()} · ${t(`common.languages.${option}`)}`}
            data-switch-locale={on ? undefined : option}
            onClick={on ? undefined : () => onLocaleChange(option)}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

interface BarProps {
  /** Marca de la esquina: el nombre de la festejada. */
  name: string;
  /** "XV" o "16". */
  mark: string;
  nav?: ReactNode;
  language: ReactNode;
  extra?: ReactNode;
  onHome: (event: MouseEvent<HTMLAnchorElement>) => void;
}

/** Barra flotante: emblema, nombre, navegación e idioma. */
export function Bar({ name, mark, nav, language, extra, onHome }: BarProps) {
  return (
    <header className="qv-bar">
      <a className="qv-mk" href="#qv-top" onClick={onHome}>
        <Mark />
        <span className="qv-mk-t">
          <span>{name}</span> <span className="qv-mk-x">{mark}</span>
        </span>
      </a>
      {nav}
      {language}
      {extra}
    </header>
  );
}

interface SectionHeadProps {
  left: ReactNode;
  right?: ReactNode;
  /** `true` cuando la etiqueta es el único título de la sección: se pinta como `<h2>`. */
  heading?: boolean;
  id?: string;
  muted?: boolean;
}

/** Renglón de etiquetas que abre cada sección. */
export function SectionHead({ left, right, heading, id, muted }: SectionHeadProps) {
  const Left = heading ? 'h2' : 'p';
  return (
    <div className="qv-sec-h">
      <Left className="qv-k" id={id}>
        {left}
      </Left>
      {right ? <p className={muted ? 'qv-k qv-muted' : 'qv-k'}>{right}</p> : null}
    </div>
  );
}

export interface MarqueeItem {
  text: string;
  /** Dato en cursiva junto al texto (una hora). */
  accent?: string;
}

/** Marquesina. Es decorativa: repite datos que ya están en la página. */
export function Marquee({ items }: { items: MarqueeItem[] }) {
  if (items.length === 0) return null;
  // Cada mitad debe ser más ancha que la pantalla para que el ciclo no deje huecos.
  const repeats = Math.max(1, Math.ceil(12 / items.length));
  const strip = Array.from({ length: repeats }, () => items).flat();
  return (
    <div
      className="qv-mq qv-s-ink"
      aria-hidden="true"
      style={{ '--qv-mq-time': `${Math.round(strip.length * 5.6)}s` } as CSSProperties}
    >
      {[0, 1].map((half) => (
        <div key={half}>
          {strip.map((item, index) => (
            <span key={index}>
              {item.text}
              {item.accent ? <em>{item.accent}</em> : null}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

export interface FooterLink {
  href: string;
  label: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}

interface FooterProps {
  kicker: string;
  date: string;
  links: FooterLink[];
  /** Insignia y nota de la demo del catálogo. */
  sample?: { badge: string; note: string };
  branding?: BrandingContext;
}

/** Pie: la fecha en grande y los enlaces a las otras piezas. */
export function Footer({ kicker, date, links, sample, branding }: FooterProps) {
  return (
    <footer className="qv-ft">
      <p className="qv-k qv-muted">{kicker}</p>
      <p className="qv-ft-big">{date}</p>
      {links.length > 0 || sample ? (
        <div className="qv-ft-row">
          {links.map((link) => (
            <a
              key={link.href + link.label}
              className="qv-lnk"
              href={link.href}
              onClick={link.onClick}
            >
              {link.label}
            </a>
          ))}
          {sample ? <span className="qv-sample">{sample.badge}</span> : null}
        </div>
      ) : null}
      {sample || branding ? (
        <p className="qv-ft-small">
          {branding ? (
            <a href={branding.href} target="_top">
              {branding.label}
            </a>
          ) : null}
          {branding && sample ? ' · ' : null}
          {sample ? sample.note : null}
        </p>
      ) : null}
    </footer>
  );
}

// ── Cursor y cortina ────────────────────────────────────────────────────────

const CURSOR_TARGETS = 'a,button,.qv-giro,summary,label,input,textarea';

/** Cursor propio: un anillo que sigue al puntero. Solo con puntero fino y movimiento completo. */
export function Cursor({ enabled }: { enabled: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cursor = ref.current;
    if (!enabled || !cursor) return;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let on = false;
    let frame = 0;

    const loop = () => {
      frame = 0;
      if (!on) return;
      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;
      cursor.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      // Al alcanzar al puntero deja de pedir cuadros hasta el siguiente movimiento.
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.2) frame = requestAnimationFrame(loop);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!on) {
        on = true;
        x = targetX;
        y = targetY;
        cursor.dataset.on = 'true';
      }
      const target = event.target instanceof Element ? event.target : null;
      cursor.dataset.big = target?.closest(CURSOR_TARGETS) ? 'true' : 'false';
      if (!frame) frame = requestAnimationFrame(loop);
    };
    const onLeave = () => {
      on = false;
      cursor.dataset.on = 'false';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return <div ref={ref} className="qv-cur" aria-hidden="true" />;
}

/**
 * Cortina de cinco franjas entre piezas. La entrada es CSS puro (se retira sola
 * al cargar). `leave` va en el `onClick` de los enlaces a otra pieza: baja la
 * cortina y después navega. Con movimiento reducido el enlace navega directo.
 */
export function useCurtain(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const curtain = ref.current;
    const lift = () => {
      if (curtain) delete curtain.dataset.out;
    };
    // Al volver con el botón "atrás" la página puede venir de la memoria con la cortina abajo.
    window.addEventListener('pageshow', lift);
    const pending = timers.current;
    return () => {
      window.removeEventListener('pageshow', lift);
      pending.forEach((timer) => window.clearTimeout(timer));
      pending.length = 0;
    };
  }, []);

  const leave = useCallback(
    (event: MouseEvent<HTMLAnchorElement>) => {
      const curtain = ref.current;
      const href = event.currentTarget.getAttribute('href');
      if (!enabled || !curtain || !href || event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      if (event.currentTarget.target === '_blank') return;
      event.preventDefault();
      curtain.dataset.out = 'true';
      timers.current.push(
        window.setTimeout(() => window.location.assign(href), 800),
        window.setTimeout(() => delete curtain.dataset.out, 2600),
      );
    },
    [enabled],
  );

  return { ref, leave };
}

export function Curtain({ curtainRef }: { curtainRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={curtainRef} className="qv-ct" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

/** Desplaza hasta un elemento de la pieza sin tocar el `#hash` (ahí vive el invitado de la demo). */
export function scrollToId(id: string, smooth: boolean) {
  const target = document.getElementById(id);
  if (!target || typeof target.scrollIntoView !== 'function') return;
  target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
}

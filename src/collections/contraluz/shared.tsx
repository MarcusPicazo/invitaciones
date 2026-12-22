import {
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

import { intlLocales, locales, type Locale } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import type { BrandingContext } from '../_contract/types';
import { Emphasis, pad, splitGraphemes, stripEmphasis } from '../_runtime';

/**
 * Partes que comparten la invitación y la página del evento de Contraluz.
 * Nada aquí lleva texto fijo: todo sale de `messages/*.json` o de los datos.
 */

// ── Texto ───────────────────────────────────────────────────────────────────

/** Variable CSS con tipo: `cssVars({ '--i': 2 })`. */
export function cssVars(vars: Record<`--${string}`, string | number>): CSSProperties {
  return vars as CSSProperties;
}

/** Parte un texto en unidades que nunca se cortan: palabras, y trozos tras un guion. */
function units(word: string): string[] {
  return word.match(/[^-]+-*|-+/g) ?? [word];
}

/**
 * Si el título no marca su énfasis con asteriscos, se resalta la última
 * palabra: todos los títulos de Contraluz llevan un remate en cursiva.
 */
export function emphasize(text: string): string {
  return /\*[^*]+\*/.test(text) ? text : text.replace(/(\S+)\s*$/, '*$1*');
}

/**
 * Palabras (`.ctz-w`) y letras (`.ctz-c`) sueltas de un texto. Con `counter`,
 * cada letra lleva su índice en `--i` para escalonar animaciones CSS.
 */
function splitNodes(
  text: string,
  by: 'char' | 'word',
  keyPrefix: string | number,
  counter?: { index: number },
): ReactNode[] {
  return text.split(/(\s+)/).map((token, tokenKey) => {
    if (!token) return null;
    if (/^\s+$/.test(token)) return ' ';
    return units(token).map((unit, unitKey) => (
      <span key={`${keyPrefix}-${tokenKey}-${unitKey}`} className="ctz-w">
        {by === 'word'
          ? unit
          : splitGraphemes(unit).map((char, charKey) => (
              <span
                key={charKey}
                className="ctz-c"
                style={counter ? cssVars({ '--i': counter.index++ }) : undefined}
              >
                {char}
              </span>
            ))}
      </span>
    ));
  });
}

interface LettersProps {
  /** Admite `*énfasis*`. */
  text: string;
  /** `char`: letra por letra (por defecto). `word`: palabra por palabra. */
  by?: 'char' | 'word';
  /** Pone `--i` en cada letra (para escalonar animaciones CSS). */
  indexed?: boolean;
}

/**
 * Pinta un texto en palabras y letras sueltas para animarlas. Se pinta en el
 * servidor: las entradas en CSS arrancan en el primer pintado. Los lectores de
 * pantalla leen el texto completo, no letra por letra.
 */
export function Letters({ text, by = 'char', indexed = false }: LettersProps): ReactNode {
  const counter = indexed ? { index: 0 } : undefined;
  const nodes = text
    .split(/\*([^*]+)\*/g)
    .map((part, key) =>
      key % 2 === 1 ? (
        <em key={key}>{splitNodes(part, by, key, counter)}</em>
      ) : (
        splitNodes(part, by, key, counter)
      ),
    );

  // Palabra por palabra el texto se lee bien tal cual; letra por letra no.
  if (by === 'word') return nodes;
  return (
    <>
      <span className="ctz-sr">{stripEmphasis(text)}</span>
      <span aria-hidden="true">{nodes}</span>
    </>
  );
}

interface HeadingProps {
  text: string;
  id?: string;
  className?: string;
  /** Las letras se arman y se deshacen con el scroll. */
  scatter?: boolean;
}

/** Título de sección con su remate en cursiva. */
export function Heading({ text, id, className = 'ctz-h2', scatter = true }: HeadingProps) {
  return (
    <h2 id={id} className={className} data-scatter={scatter ? '' : undefined}>
      {scatter ? <Letters text={emphasize(text)} /> : <Emphasis text={emphasize(text)} />}
    </h2>
  );
}

/**
 * Factor (0–1) para encoger un texto gigante según su palabra más larga y su
 * largo total: los nombres muy largos caben sin desbordarse.
 */
export function fitScale(texts: string[], maxWord: number, maxTotal = maxWord * 2): number {
  const words = texts.flatMap((text) => text.split(/\s+/).flatMap(units));
  const longestWord = Math.max(1, ...words.map((word) => splitGraphemes(word).length));
  const longestText = Math.max(1, ...texts.map((text) => splitGraphemes(text).length));
  const scale = Math.min(1, maxWord / longestWord, Math.sqrt(maxTotal / longestText));
  return Math.round(scale * 1000) / 1000;
}

// ── Datos del evento ────────────────────────────────────────────────────────

/** Fecha corta con puntos, en el orden del idioma: "17.04.2027" / "04.17.2027". */
export function dateDots(view: EventView, t: Translator): string {
  const parts = view.dateParts({ day: '2-digit', month: '2-digit', year: 'numeric' });
  return t('common.dateDots', {
    day: parts.day ?? '',
    month: parts.month ?? '',
    year: parts.year ?? '',
  });
}

/** Partes del lugar ("Valle de Bravo, Estado de México" → dos partes). */
export function placeParts(place: string): string[] {
  return place
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/** "Sofía y Mateo" / "Sofía and Mateo". */
export function listNames(names: string[], locale: Locale): string {
  return new Intl.ListFormat(intlLocales[locale], { type: 'conjunction' }).format(names);
}

/** Etiqueta de la esquina: los nombres, o sus iniciales si son muy largos. */
export function markLabel(names: string[], and: string): string {
  const full = names.join(` ${and} `);
  if (full.length <= 18) return full;
  return names.map((name) => splitGraphemes(name.trim())[0]?.toUpperCase() ?? '').join(` ${and} `);
}

/** Idioma al que cambia el botón, si el evento tiene más de uno. */
export function nextLocale(data: EventData, locale: Locale): Locale | undefined {
  return locales.find((candidate) => candidate !== locale && data.locales.includes(candidate));
}

// ── Iconos ──────────────────────────────────────────────────────────────────

export function Arrow() {
  return (
    <svg
      className="ctz-arr"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M4 12h16M13 5l7 7-7 7" />
    </svg>
  );
}

function SunMark() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
      <circle cx="12" cy="9" r="6.5" />
      <rect x="5" y="18" width="14" height="1.6" />
      <rect x="8" y="21.4" width="8" height="1.6" />
    </svg>
  );
}

// ── Nombres a contraluz ─────────────────────────────────────────────────────

interface NamesProps {
  names: string[];
  /** Signo entre los dos nombres. */
  and: string;
  /** La capa en tinta es el `<h1>`; la capa recortada por el sol es decorativa. */
  as: 'h1' | 'div';
  /** Encoge los nombres largos (ver `fitScale`). */
  fit: number;
  /** Apila los nombres aunque haya espacio para ponerlos en una línea. */
  stacked?: boolean;
}

/** Los nombres en grande. Se pintan dos veces, idénticos: una capa por color. */
export function Names({ names, and, as: Tag, fit, stacked }: NamesProps) {
  const counter = { index: 0 };
  const line = (text: string, className: string) => (
    <span className={className} aria-hidden="true">
      {splitNodes(text, 'char', className, counter)}
    </span>
  );
  const [first, second] = names;
  return (
    <Tag
      className="ctz-nm"
      data-long={fit < 1 ? '' : undefined}
      data-stacked={stacked ? '' : undefined}
      style={cssVars({ '--ctz-fit': fit })}
    >
      {Tag === 'h1' ? <span className="ctz-sr">{names.join(` ${and} `)}</span> : null}
      {first ? line(first, 'ctz-n ctz-n1') : null}
      {second ? line(and, 'ctz-amp') : null}
      {second ? line(second, 'ctz-n ctz-n2') : null}
    </Tag>
  );
}

// ── Barra, menú y pie ───────────────────────────────────────────────────────

export interface PieceLink {
  /** Falta solo en la pieza que se está viendo. */
  href?: string;
  label: string;
}

export interface MenuState {
  id: string;
  open: boolean;
  toggle: () => void;
  close: () => void;
}

/** Estado del menú a pantalla completa. Se cierra con Escape. */
export function useMenu(id: string): MenuState {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((value) => !value), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(id)}"]`)?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, id]);

  return { id, open, toggle, close };
}

function scrollToTop(reducedMotion: boolean) {
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
}

interface BarProps {
  data: EventData;
  locale: Locale;
  t: Translator;
  /** Nombres o iniciales de los protagonistas. */
  label: string;
  onLocaleChange: ((locale: Locale) => void) | undefined;
  /** Si no llega, no hay botón de menú. */
  menu: MenuState | undefined;
  reducedMotion: boolean;
}

export function Bar({ data, locale, t, label, onLocaleChange, menu, reducedMotion }: BarProps) {
  const next = nextLocale(data, locale);
  return (
    <header className="ctz-bar">
      <button
        type="button"
        className="ctz-pill"
        aria-label={`${label} · ${t('common.toTop')}`}
        onClick={() => {
          menu?.close();
          scrollToTop(reducedMotion);
        }}
      >
        <SunMark />
        <span>{label}</span>
      </button>
      <div className="ctz-bar-r">
        {onLocaleChange && next ? (
          <button
            type="button"
            className="ctz-pill"
            lang={next}
            data-switch-locale={next}
            onClick={() => onLocaleChange(next)}
          >
            {next.toUpperCase()}
            <span className="ctz-sr"> · {t('common.switchLanguage')}</span>
          </button>
        ) : null}
        {menu ? (
          <button
            type="button"
            className="ctz-pill"
            aria-expanded={menu.open}
            aria-controls={menu.id}
            onClick={menu.toggle}
          >
            {menu.open ? t('common.close') : t('common.menu')}
          </button>
        ) : null}
      </div>
    </header>
  );
}

interface MenuProps {
  menu: MenuState;
  t: Translator;
  /** Piezas del evento: invitación, página, álbum. */
  pieces: PieceLink[];
  /** Secciones de esta página, por `id`. */
  sections?: Array<{ id: string; label: string }>;
  reducedMotion: boolean;
}

/** Menú a pantalla completa que se abre en círculo desde su botón. */
export function Menu({ menu, t, pieces, sections = [], reducedMotion }: MenuProps) {
  return (
    <nav
      className="ctz-menu"
      id={menu.id}
      aria-label={t('common.menuLabel')}
      data-open={menu.open ? '' : undefined}
    >
      <div className="ctz-menu-main">
        {pieces.map((piece, index) => {
          const content = (
            <>
              <i aria-hidden="true">{pad(index + 1)}</i>
              <span>{piece.label}</span>
            </>
          );
          // La pieza actual no navega: cierra el menú y vuelve arriba.
          return piece.href ? (
            <a
              key={index}
              href={piece.href}
              data-curtain=""
              style={cssVars({ '--i': index })}
              onClick={menu.close}
            >
              {content}
            </a>
          ) : (
            <button
              key={index}
              type="button"
              aria-current="page"
              style={cssVars({ '--i': index })}
              onClick={() => {
                menu.close();
                scrollToTop(reducedMotion);
              }}
            >
              {content}
            </button>
          );
        })}
      </div>
      {sections.length > 0 ? (
        <ul className="ctz-menu-sub ctz-mono" aria-label={t('common.sectionsLabel')}>
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                onClick={(event) => {
                  menu.close();
                  const target = document.getElementById(section.id);
                  if (!target) return;
                  event.preventDefault();
                  target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
                }}
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </nav>
  );
}

interface FootProps {
  t: Translator;
  /** Despedida en grande. */
  big?: string;
  /** Enlaces a las otras piezas del evento. */
  pieces: Array<Required<PieceLink>>;
  /** Aviso de datos de muestra (solo en la demo). */
  note?: string;
  /** Última línea: nombres y fecha. */
  sign: string;
  branding: BrandingContext | undefined;
}

export function Foot({ t, big, pieces, note, sign, branding }: FootProps) {
  return (
    <footer className="ctz-foot ctz-solbg">
      <div className="ctz-wrap">
        {big ? <p className="ctz-foot-big">{big}</p> : null}
        {pieces.length > 0 || note ? (
          <div className="ctz-foot-row">
            {pieces.length > 0 ? (
              <nav className="ctz-foot-links ctz-mono" aria-label={t('common.piecesLabel')}>
                {pieces.map((piece, index) => (
                  <a key={index} href={piece.href} data-curtain="">
                    {piece.label}
                  </a>
                ))}
              </nav>
            ) : null}
            {note ? <p className="ctz-foot-note">{note}</p> : null}
          </div>
        ) : null}
        <p className="ctz-mono ctz-foot-sign">
          <span>{sign}</span>
          {branding ? (
            <a className="ctz-foot-brand" href={branding.href} target="_top">
              {branding.label}
            </a>
          ) : null}
        </p>
      </div>
    </footer>
  );
}

// ── Cortina entre piezas ────────────────────────────────────────────────────

const CURTAIN_STRIPES = [0, 1, 2, 3, 4];

/**
 * Cortina de cinco franjas al pasar de una pieza a otra. No usa enrutador: al
 * hacer clic en un enlace interno (`a[data-curtain]`) sube la cortina y después
 * navega con `location.href`. Con movimiento reducido el enlace navega normal.
 *
 * @param entering La pieza entra descubriéndose (página del evento).
 */
export function Curtain({
  rootRef,
  enabled,
  entering,
}: {
  rootRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  entering: boolean;
}) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || !root) return;
    let go = 0;
    let reset = 0;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>(
        'a[data-curtain]',
      );
      if (!link || link.target === '_blank') return;
      event.preventDefault();
      setLeaving(true);
      window.clearTimeout(go);
      window.clearTimeout(reset);
      go = window.setTimeout(() => {
        window.location.href = link.href;
      }, 760);
      // Si la navegación no ocurre (descarga, bloqueo), la cortina se retira.
      reset = window.setTimeout(() => setLeaving(false), 2600);
    };
    // Al volver con el botón "atrás" la página revive tal como se dejó.
    const onShow = (event: PageTransitionEvent) => {
      if (event.persisted) setLeaving(false);
    };

    root.addEventListener('click', onClick);
    window.addEventListener('pageshow', onShow);
    return () => {
      window.clearTimeout(go);
      window.clearTimeout(reset);
      root.removeEventListener('click', onClick);
      window.removeEventListener('pageshow', onShow);
    };
  }, [rootRef, enabled]);

  const state = leaving ? 'out' : entering ? 'in' : undefined;
  return (
    <div className="ctz-curtain" data-state={state} aria-hidden="true">
      {CURTAIN_STRIPES.map((stripe) => (
        <i key={stripe} style={cssVars({ '--i': stripe })} />
      ))}
    </div>
  );
}

// ── Movimiento ──────────────────────────────────────────────────────────────

/**
 * ¿Se puede cargar el movimiento con GSAP?
 *
 * Al hidratar, la pieza recibe `reducedMotion=false` durante un instante (el
 * servidor no conoce la preferencia) y enseguida el valor real. El script previo
 * al pintado ya dejó la respuesta en `<html data-motion>`: leerla aquí evita que
 * ese primer instante descargue GSAP para quien pidió movimiento reducido.
 */
export function motionAllowed(reducedMotion: boolean): boolean {
  if (reducedMotion) return false;
  if (typeof document === 'undefined') return true;
  return document.documentElement.getAttribute('data-motion') !== 'reduced';
}

// ── Entrada en CSS ──────────────────────────────────────────────────────────

/**
 * La entrada de cada pieza es una línea de tiempo hecha solo con CSS (arranca
 * en el primer pintado, sin esperar a JavaScript). Su última animación es un
 * "reloj" sin efecto visible: cuando termina, la entrada acabó.
 *
 * Devuelve `true` cuando la entrada terminó (o si no hay entrada).
 */
export function useEntry(
  rootRef: RefObject<HTMLElement | null>,
  clock: string,
  enabled: boolean,
  totalMs: number,
): boolean {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!enabled || done || !root) return;
    const finish = () => setDone(true);
    const onEnd = (event: AnimationEvent) => {
      if (event.animationName === clock) finish();
    };
    root.addEventListener('animationend', onEnd);

    // Si React llegó tarde, el reloj pudo terminar antes de que escucháramos.
    let wait = totalMs + 1500;
    if (typeof root.getAnimations === 'function') {
      const running = root
        .getAnimations({ subtree: true })
        .some((animation) => (animation as CSSAnimation).animationName === clock);
      if (!running) wait = Math.max(0, totalMs - performance.now());
    }
    const timer = window.setTimeout(finish, wait);

    return () => {
      root.removeEventListener('animationend', onEnd);
      window.clearTimeout(timer);
    };
  }, [rootRef, clock, enabled, done, totalMs]);

  return !enabled || done;
}

/**
 * Salta la entrada: adelanta todas sus animaciones al instante `toMs` o, si ya
 * pasaron de ahí, las acelera. Devuelve `false` si el navegador no lo permite.
 */
export function skipEntry(root: HTMLElement, prefix: string, toMs: number): boolean {
  if (typeof root.getAnimations !== 'function') return false;
  const animations = root
    .getAnimations({ subtree: true })
    .filter((animation) => (animation as CSSAnimation).animationName?.startsWith(prefix));
  if (animations.length === 0) return false;
  const now = Math.max(...animations.map((animation) => Number(animation.currentTime ?? 0)));
  for (const animation of animations) {
    if (now < toMs) animation.currentTime = toMs;
    else animation.updatePlaybackRate(3);
  }
  return true;
}

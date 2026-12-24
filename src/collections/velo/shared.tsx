import {
  Fragment,
  useEffect,
  useRef,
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
import { splitGraphemes } from '../_runtime';
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle } from '../_runtime/motion-kit/MotionLevel';
import { SplitReveal, type SplitRevealProps } from '../_runtime/motion-kit/SplitReveal';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten las piezas de Velo. Nada aquí lleva texto fijo: todo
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
      className={className ? `vl-pill ${className}` : 'vl-pill'}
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
      className="vl-pill vl-motion"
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
 * Los nombres, enormes, letra por letra.
 *
 * Cada letra va dos veces: una en línea fina (solo el contorno) y otra llena
 * encima. La fina se ve desde el primer pintado y la llena aparece después, de
 * modo que el nombre "gana peso" sin animar más que opacidad y transform. Los
 * lectores de pantalla leen el título completo.
 */
export function Names({
  view,
  t,
  as: Tag = 'h1',
  run = true,
}: {
  view: EventView;
  t: Translator;
  as?: 'h1' | 'p';
  /** `false` retiene la entrada (la invitación espera a que se levante el velo). */
  run?: boolean;
}) {
  const names = view.names.length === 2 ? view.names : [view.title];
  const longest = Math.max(...names.map((name) => splitGraphemes(name).length));
  const size = longest <= 7 ? 'xl' : longest <= 11 ? 'l' : longest <= 18 ? 'm' : 's';
  let position = 0;
  return (
    <Tag className="vl-names" data-size={size} data-run={run ? '' : undefined}>
      <span className="mk-sr">{view.title}</span>
      <span className="vl-names-visual" aria-hidden="true">
        {names.map((name, nameIndex) => (
          <Fragment key={nameIndex}>
            {nameIndex > 0 ? <span className="vl-amp">{t('common.and')}</span> : null}
            <span className="vl-name">
              {name
                .split(/\s+/)
                .filter(Boolean)
                .map((word, wordIndex) => (
                  <Fragment key={wordIndex}>
                    {wordIndex > 0 ? ' ' : null}
                    <span className="vl-word">
                      {splitGraphemes(word).map((char, charIndex) => (
                        <span
                          key={charIndex}
                          className="vl-ch"
                          style={{ '--i': position++ } as CSSProperties}
                        >
                          <span className="vl-ch-o">{char}</span>
                          <span className="vl-ch-f">{char}</span>
                        </span>
                      ))}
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

/**
 * Un párrafo partido en palabras (`--i` cada una, `--n` el total): la carta se
 * entinta palabra por palabra con el avance de su escena. El texto sigue siendo
 * un párrafo normal para quien lo lee o lo escucha.
 */
export function Words({ text, className }: { text: string; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <p className={className} style={{ '--n': words.length } as CSSProperties}>
      {words.map((word, index) => (
        <Fragment key={index}>
          {index > 0 ? ' ' : null}
          <span className="vl-w" style={{ '--i': index } as CSSProperties}>
            {word}
          </span>
        </Fragment>
      ))}
    </p>
  );
}

/** Fecha en cifras, en el orden del idioma: "05 · 22 · 27" / "22 · 05 · 27". */
export function numericDate(view: EventView): string {
  return view
    .date({ day: '2-digit', month: '2-digit', year: '2-digit' })
    .split(/\D+/)
    .filter(Boolean)
    .join(' · ');
}

/** Cabecera de capítulo: título con máscara de línea y, si hay, una frase de entrada. */
export function ChapterHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <header className="vl-head">
      <Lines as="h2" className="vl-h2" text={title} />
      {intro ? (
        <p className="vl-lede" data-vl-rise="">
          {intro}
        </p>
      ) : null}
    </header>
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
    <footer className="vl-footer">
      {children}
      {branding ? (
        <a className="vl-brand" href={branding.href} target="_top">
          {branding.label}
        </a>
      ) : null}
    </footer>
  );
}

/**
 * `true` un instante después de montar. Al hidratar, el primer render todavía no
 * sabe si el invitado pidió menos movimiento (se corrige enseguida); los módulos
 * de la biblioteca que piden GSAP al montarse (`Curtain`, `MediaFrame` en modo
 * miniatura) se montan después de esa espera, para que nadie que no lo va a
 * usar lo descargue.
 */
export function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return settled;
}

/**
 * Texto que entra con máscara de línea: la firma de scroll de los títulos de Velo.
 *
 * `SplitReveal` parte el texto (y pide GSAP) en cuanto se monta. Aquí espera a
 * que el título esté cerca de la pantalla: así la carga inicial no parte todos
 * los títulos de la página de golpe, y quien pidió menos movimiento no descarga
 * nada (hasta entonces se pinta en `minimo`, que no usa GSAP).
 */
export function Lines(props: Omit<SplitRevealProps, 'by' | 'mask' | 'level'>) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          watcher.disconnect();
        }
      },
      { rootMargin: '50% 0px' },
    );
    watcher.observe(box);
    return () => watcher.disconnect();
  }, []);
  return (
    <div ref={boxRef} className="vl-lines">
      <SplitReveal {...props} by="lines" mask level={near ? undefined : 'minimo'} />
    </div>
  );
}

/**
 * Entradas de Velo al asomarse a la pantalla. Nunca corre en `minimo`.
 *
 * `[data-vl-rise]` (bloques que se posan), `.vl-stroke` (pinceladas que se
 * pintan) y `.vl-cover` (la portada bajo su velo) entran con CSS: un solo
 * observador les pone `data-vl-in` al asomarse. Lo que ya está en pantalla al
 * armar no se esconde. Lo que depende del scroll lo llevan las escenas
 * (`Pinned`, `Scrub`, `Cut`).
 */
export function useVeloMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: readonly unknown[],
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>('[data-vl-rise], .vl-stroke, .vl-cover'),
    );
    const fold = window.innerHeight * 0.94;
    const waiting = items.filter((element) => {
      if (element.getBoundingClientRect().top >= fold) return true;
      element.dataset.vlIn = 'now';
      return false;
    });
    root.dataset.vlArmed = '';
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.vlIn = '';
          watcher.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    waiting.forEach((element) => watcher.observe(element));
    return () => {
      watcher.disconnect();
      delete root.dataset.vlArmed;
      items.forEach((element) => delete element.dataset.vlIn);
    };
    // Las dependencias las decide quien llama (idioma, apertura terminada).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);
}

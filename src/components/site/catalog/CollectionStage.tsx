'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  ViewTransition,
  type CSSProperties,
  type ReactNode,
} from 'react';

import { Stories } from '@/collections/_runtime/motion-kit/Stories';
import { Link } from '@/i18n/navigation';
import { demoSrc, type SitePalette } from '@/lib/site/catalog';

import { setLiveAccent } from '../LiveAccent';
import { LivePhone, type LivePhonePoster } from '../LivePhone';
import { useSiteMotionLevel } from '../SiteMotion';

/**
 * Página de colección · el teléfono y sus capítulos (sección 5 de
 * `docs/ETAPA-2-5-SITIO.md`).
 *
 * - **Escritorio**: el teléfono queda fijo a la derecha con la demo en vivo y,
 *   encima, los selectores de paleta y tipografía. A la izquierda, los
 *   capítulos; el que cruza el centro de la pantalla decide qué muestra el
 *   teléfono (invitación, página o álbum, y hasta qué sección baja).
 * - **Celular**: los mismos capítulos como historias (`Stories` de la
 *   biblioteca de movimiento), con el teléfono detrás; la última tarjeta es
 *   "Personaliza esta colección".
 * - Elegir paleta, tipografía o apertura cambia la dirección de la demo
 *   (`?palette=`, `?font=`, `?intro=`) y re-tiñe el sitio (acento vivo).
 * - Sin JavaScript se leen todos los capítulos, uno debajo del otro.
 *
 * Todo llega resuelto del servidor: aquí no entra ningún manifiesto.
 */

export type StagePiece = 'invitation' | 'site' | 'album';

export interface StageVariant {
  /** Tipo de evento: `quince`, `sweet16`… */
  id: string;
  label: string;
  /** Una entrada por pieza que la colección tiene. */
  pieces: Partial<
    Record<StagePiece, { src: string; frameTitle: string; poster?: LivePhonePoster }>
  >;
}

export interface StageChapter {
  id: string;
  numeral: string;
  label: string;
  title: string;
  text: string;
  piece: StagePiece;
  /** Sección de la página del evento hasta la que baja el teléfono. */
  section?: string;
}

export interface StageSlot {
  id: string;
  label: string;
  /** "Photo or video · up to 6 · Event page". */
  detail: string;
  required: boolean;
  tag: string;
}

export interface CollectionStageProps {
  slug: string;
  /** Tipos de evento, con el principal primero. */
  variants: readonly StageVariant[];
  pieces: readonly { id: StagePiece; label: string; text: string }[];
  palettes: readonly SitePalette[];
  fonts: readonly { id: string; label: string; hint: string }[];
  intros: readonly { id: string; label: string }[];
  defaults: { palette: string; font: string; intro: string };
  chapters: readonly StageChapter[];
  slots: readonly StageSlot[];
  /** Texto del capítulo de medios cuando la colección no lleva ninguno. */
  noMedia: string;
  /** "También acepta un color tuyo", si la colección lo admite. */
  customNote?: string;
  last: { numeral: string; label: string; title: string; text: string };
  labels: {
    chapters: string;
    eventGroup: string;
    paletteGroup: string;
    fontGroup: string;
    introGroup: string;
    pieceGroup: string;
    nowShowing: string;
    openDemo: string;
    playHere: string;
    personalize: string;
    tapHint: string;
    stories: { next: string; previous: string; pause: string; play: string };
    /** "Chapter 2 of 7": una por tarjeta. */
    progress: readonly string[];
  };
}

const NARROW_QUERY = '(max-width: 899px)';
/** Sin ningún gesto, la demo se monta este rato después de cargar. */
const LIVE_AFTER_MS = 6000;
const WAKE_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
const SECTION_TRIES = 14;
const SECTION_EVERY_MS = 450;
const CHAPTER_SETTLE_MS = 260;

function subscribeNarrow(onChange: () => void) {
  const list = window.matchMedia(NARROW_QUERY);
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
}
const readNarrow = () => window.matchMedia(NARROW_QUERY).matches;
const noSubscribe = () => () => {};
/** La paleta con la que se llegó desde el catálogo (`?palette=`). */
const readUrlPalette = () => new URLSearchParams(window.location.search).get('palette');

export function CollectionStage({
  slug,
  variants,
  pieces,
  palettes,
  fonts,
  intros,
  defaults,
  chapters,
  slots,
  noMedia,
  customNote,
  last,
  labels,
}: CollectionStageProps) {
  const level = useSiteMotionLevel();
  const narrow = useSyncExternalStore(subscribeNarrow, readNarrow, () => false);
  const urlPalette = useSyncExternalStore(noSubscribe, readUrlPalette, () => null);

  const phoneRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [variantId, setVariantId] = useState(variants[0]?.id);
  const [pickedPalette, setPickedPalette] = useState<string | null>(null);
  const [fontId, setFontId] = useState(defaults.font);
  const [introId, setIntroId] = useState(defaults.intro);
  const [chapter, setChapter] = useState(0);
  const [pickedPiece, setPickedPiece] = useState<StagePiece | null>(null);
  const [awake, setAwake] = useState(false);
  const [asked, setAsked] = useState(false);
  const [visible, setVisible] = useState(true);

  const variant = variants.find((entry) => entry.id === variantId) ?? variants[0];
  const palette =
    palettes.find((entry) => entry.id === (pickedPalette ?? urlPalette)) ?? palettes[0];
  const current = chapters[Math.min(chapter, chapters.length - 1)];
  const wanted = pickedPiece ?? current?.piece ?? 'invitation';
  const piece: StagePiece = variant?.pieces[wanted] ? wanted : 'invitation';
  const shown = variant?.pieces[piece];
  const section = pickedPiece === null && piece === 'site' ? current?.section : undefined;
  const pieceLabel = pieces.find((entry) => entry.id === piece)?.label ?? '';
  const src = shown
    ? demoSrc(shown.src, { palette: palette?.id, font: fontId, intro: introId }, defaults)
    : '';
  const moves = level !== 'minimo';
  const live = awake && visible && (moves || asked);

  // El sitio toma el color de la paleta elegida.
  const accent = palette?.accent;
  useEffect(() => {
    if (accent) setLiveAccent(accent);
  }, [accent]);
  useEffect(() => () => setLiveAccent(null), []);

  // La demo espera al primer gesto o a que la página lleve un rato quieta.
  useEffect(() => {
    if (awake) return;
    const wake = () => setAwake(true);
    const timer = window.setTimeout(wake, LIVE_AFTER_MS);
    WAKE_EVENTS.forEach((type) =>
      window.addEventListener(type, wake, { once: true, passive: true }),
    );
    return () => {
      window.clearTimeout(timer);
      WAKE_EVENTS.forEach((type) => window.removeEventListener(type, wake));
    };
  }, [awake]);

  useEffect(() => {
    const element = phoneRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Escritorio: el capítulo que cruza el centro de la pantalla manda en el teléfono.
  useEffect(() => {
    const list = listRef.current;
    if (!list || narrow) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((candidate) => candidate.isIntersecting);
        const index = Number((entry?.target as HTMLElement | undefined)?.dataset.index);
        if (!Number.isInteger(index)) return;
        window.clearTimeout(timer);
        // Al pasar de largo varios capítulos, solo cuenta el que se queda.
        timer = window.setTimeout(() => {
          setChapter(index);
          setPickedPiece(null);
        }, CHAPTER_SETTLE_MS);
      },
      { rootMargin: '-48% 0px -48% 0px' },
    );
    list.querySelectorAll('[data-index]').forEach((element) => observer.observe(element));
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [narrow]);

  // La página del evento baja sola hasta la sección de la que habla el capítulo.
  useEffect(() => {
    if (!live || !section || section === 'hero') return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      let target: Element | null | undefined;
      try {
        const doc = phoneRef.current?.querySelector('iframe')?.contentDocument;
        if (doc?.readyState === 'complete') {
          target = doc.querySelector(`[data-section="${section}"]`);
        }
      } catch {
        // Marco de otro origen: no se toca.
      }
      if (target) target.scrollIntoView({ behavior: moves ? 'smooth' : 'auto', block: 'start' });
      if (target || tries >= SECTION_TRIES) window.clearInterval(timer);
    }, SECTION_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [live, section, src, moves]);

  if (!variant || !palette || !shown) return null;

  const ask = () => {
    setAwake(true);
    setAsked(true);
  };

  const extras = (id: string): ReactNode => {
    if (id === 'opening' && intros.length > 1) {
      return (
        <div role="group" aria-label={labels.introGroup} className="st-cap__opciones">
          {intros.map((intro) => (
            <button
              key={intro.id}
              type="button"
              className="st-chip st-chip--fino"
              aria-pressed={intro.id === introId}
              onClick={() => {
                setIntroId(intro.id);
                setPickedPiece('invitation');
                ask();
              }}
            >
              {intro.label}
            </button>
          ))}
        </div>
      );
    }
    if (id === 'includes') {
      return (
        <div role="group" aria-label={labels.pieceGroup} className="st-cap__piezas">
          {pieces.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className="st-cap__pieza"
              aria-pressed={entry.id === piece}
              onClick={() => {
                setPickedPiece(entry.id);
                ask();
              }}
            >
              <span className="st-cap__pieza-nombre">{entry.label}</span>
              <span className="st-cap__pieza-texto">{entry.text}</span>
            </button>
          ))}
        </div>
      );
    }
    if (id === 'media') {
      return slots.length > 0 ? (
        <ul className="st-cap__medios">
          {slots.map((slot) => (
            <li key={slot.id}>
              <span className="st-cap__medio-nombre">{slot.label}</span>
              <span className="voz-mono st-cap__medio-detalle">{slot.detail}</span>
              <span
                className="voz-mono st-cap__etiqueta"
                data-required={slot.required || undefined}
              >
                {slot.tag}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="st-cap__nota">{noMedia}</p>
      );
    }
    if (id === 'palettes') {
      return (
        <>
          <div role="group" aria-label={labels.paletteGroup} className="st-cap__paletas">
            {palettes.map((entry) => (
              <button
                key={entry.id}
                type="button"
                className="st-cap__paleta"
                aria-pressed={entry.id === palette.id}
                style={{ '--p-bg': entry.bg, '--p-dot': entry.dot } as CSSProperties}
                onClick={() => {
                  setPickedPalette(entry.id);
                  ask();
                }}
              >
                <span className="st-cap__muestra" aria-hidden="true" />
                {entry.name}
              </button>
            ))}
          </div>
          {customNote ? <p className="st-cap__nota">{customNote}</p> : null}
        </>
      );
    }
    return null;
  };

  const cards = [
    ...chapters.map((entry) => ({
      key: entry.id,
      numeral: entry.numeral,
      label: entry.label,
      title: entry.title,
      text: entry.text,
      extra: extras(entry.id),
    })),
    {
      key: 'last',
      numeral: last.numeral,
      label: last.label,
      title: last.title,
      text: last.text,
      extra: (
        <Link
          href={{ pathname: '/estudio/[collection]', params: { collection: slug } }}
          className="st-boton st-boton--vivo"
          data-cta="personalize"
        >
          {labels.personalize}
        </Link>
      ),
    },
  ];

  const body = (card: (typeof cards)[number], index: number) => (
    <div className="st-cap__panel">
      <p className="voz-mono st-cap__rotulo">
        <span className="st-cap__numeral">{card.numeral}</span>
        {card.label}
      </p>
      <h2 className="st-cap__titulo">{card.title}</h2>
      <p className="st-cap__texto">{card.text}</p>
      {card.extra}
      {narrow && index === 0 ? (
        <p className="voz-mono st-cap__pista" aria-hidden="true">
          {labels.tapHint} →
        </p>
      ) : null}
    </div>
  );

  return (
    <div className="st-col__cuerpo">
      <div className="st-col__escena">
        <div className="st-col__controles">
          {variants.length > 1 ? (
            <div role="group" aria-label={labels.eventGroup} className="st-col__segmento">
              {variants.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  aria-pressed={entry.id === variant.id}
                  onClick={() => {
                    setVariantId(entry.id);
                    ask();
                  }}
                >
                  {entry.label}
                </button>
              ))}
            </div>
          ) : null}
          <div className="st-col__selector">
            <p className="voz-mono st-col__selector-rotulo" aria-hidden="true">
              {labels.paletteGroup}
            </p>
            <div role="group" aria-label={labels.paletteGroup} className="st-col__puntos">
              {palettes.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="st-punto"
                  aria-pressed={entry.id === palette.id}
                  aria-label={entry.name}
                  title={entry.name}
                  data-palette={entry.id}
                  style={{ '--p-bg': entry.bg, '--p-dot': entry.dot } as CSSProperties}
                  onClick={() => {
                    setPickedPalette(entry.id);
                    ask();
                  }}
                >
                  <span aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
          {fonts.length > 1 ? (
            <div className="st-col__selector">
              <p className="voz-mono st-col__selector-rotulo" aria-hidden="true">
                {labels.fontGroup}
              </p>
              <div role="group" aria-label={labels.fontGroup} className="st-col__fuentes">
                {fonts.map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    className="st-chip st-chip--fino"
                    aria-pressed={font.id === fontId}
                    title={font.hint}
                    data-font={font.id}
                    onClick={() => {
                      setFontId(font.id);
                      ask();
                    }}
                  >
                    {font.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="st-col__telefono">
          <span className="st-col__velo velo-vivo" aria-hidden="true" />
          <ViewTransition name={`telefono-${slug}`} share="st-viaje" default="none">
            <div ref={phoneRef} className="st-col__phone">
              <LivePhone
                src={src}
                title={shown.frameTitle}
                poster={shown.poster}
                live={live}
                autoEnter
                interactive={!narrow}
                priority
                sizes="(min-width: 900px) 330px, 50vw"
              />
            </div>
          </ViewTransition>
        </div>

        <div className="st-col__pie">
          <p className="voz-mono st-col__ahora" aria-live="polite">
            <span>{labels.nowShowing}</span> {pieceLabel}
          </p>
          {!moves && !asked ? (
            <button type="button" className="st-chip st-chip--fino" onClick={ask}>
              {labels.playHere}
            </button>
          ) : null}
          <a href={src} target="_blank" rel="noopener" className="st-col__abrir">
            {labels.openDemo}
            <span aria-hidden="true"> ↗</span>
          </a>
        </div>
      </div>

      {narrow ? (
        <div className="st-col__capitulos" data-modo="historias">
          <Stories
            label={labels.chapters}
            labels={{
              ...labels.stories,
              progress: (currentCard) => labels.progress[currentCard - 1] ?? '',
            }}
            defaultIndex={chapter}
            onChange={(index) => {
              setChapter(index);
              setPickedPiece(null);
              setAwake(true);
            }}
            className="st-col__historias"
          >
            {cards.map((card, index) => (
              <div key={card.key} className="st-cap st-cap--historia" data-cap={card.key}>
                {body(card, index)}
              </div>
            ))}
          </Stories>
        </div>
      ) : (
        <div ref={listRef} className="st-col__capitulos" data-modo="lista">
          {cards.map((card, index) => (
            <section
              key={card.key}
              className="st-cap"
              data-cap={card.key}
              data-index={index < chapters.length ? index : undefined}
              data-active={index === chapter || undefined}
            >
              {body(card, index)}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

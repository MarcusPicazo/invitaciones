'use client';

import {
  Activity,
  createContext,
  Fragment,
  lazy,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';

import type { Locale } from '@/i18n/locales';
import { locales, localeNames } from '@/i18n/locales';

import type { EventView } from '../_contract/event-view';
import type { EventData } from '../_contract/schema';
import type { Translator } from '../_contract/text';
import { useCountdown } from '../_runtime';
import { BigWord } from '../_runtime/motion-kit/BigWord';
import { Countdown as KitCountdown } from '../_runtime/motion-kit/Countdown';
import { Curtain, type CurtainHandle, type CurtainMask } from '../_runtime/motion-kit/Curtain';
import { getKitTranslator } from '../_runtime/motion-kit/messages';
import { MotionToggle, useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import type { ParticlesHandle } from '../_runtime/motion-kit/Particles';
import { Persistent, type PersistentState } from '../_runtime/motion-kit/Persistent';
import { Pinned } from '../_runtime/motion-kit/Pinned';
import { SceneTransition } from '../_runtime/motion-kit/SceneTransition';
import { transitionFrame } from '../_runtime/motion-kit/sceneTransition.logic';
import { Texture } from '../_runtime/motion-kit/Texture';
import { useTilt } from '../_runtime/motion-kit/Tilt';

import {
  Edge,
  Firefly,
  Foliage,
  FoliageDefs,
  Lantern,
  lanternSpot,
  Moon,
  PathArt,
  Sprig,
  StringLights,
  Swarm,
  type EdgeProps,
} from './art';
import { coverPoint, leafOutline } from './foliage';
import { useAwake } from './motion';

import '../_runtime/motion-kit/kit.css';

/**
 * Partes que comparten la invitación, la página del evento y el álbum de
 * Jardín Nocturno: el jardín de la portada, las luciérnagas, la guía, la hoja
 * que separa capítulos y las escenas comunes. Nada lleva texto fijo: todo sale
 * de `messages/*.json`, de los textos de la biblioteca o de los datos del evento.
 */

/**
 * Una marca al final de la escena: con ella `Pinned` escribe `data-step` en
 * cuanto JavaScript la arma, y el CSS sabe que ya puede partir del estado
 * inicial (si no llega, todo se queda en el estado final y se lee).
 */
export const ARMED: readonly number[] = [1];

// ── Tonos de la noche: cada capítulo cambia de color ────────────────────────

export type Tone = 'night' | 'moss' | 'ink' | 'dusk' | 'ember';

const CYCLE: readonly Tone[] = ['moss', 'night', 'dusk', 'ink'];

/** Tono del capítulo que ocupa el lugar `index` (el 0 es la portada). */
export const toneAt = (index: number): Tone =>
  index <= 0 ? 'night' : (CYCLE[(index - 1) % CYCLE.length] ?? 'moss');

const toneColor = (tone: Tone) => `var(--jn-t-${tone})`;

// ── Luciérnagas: lienzo por delante de toda la pieza ────────────────────────

export interface FliesHandle {
  /** Ráfaga de luciérnagas desde un punto de la ventana (en píxeles). */
  burst: (clientX: number, clientY: number) => void;
}

const FliesContext = createContext<FliesHandle>({ burst: () => {} });

/** Para que una escena pida una ráfaga (la cuenta regresiva, la confirmación). */
export const useFlies = () => useContext(FliesContext);

const FIREFLY_COLORS = ['var(--jn-glow)', 'var(--jn-gold)'] as const;

/**
 * El lienzo de partículas se descarga cuando hace falta (al primer gesto o a
 * los pocos segundos; nunca con movimiento reducido): no pesa en el arranque.
 */
const Particles = lazy(() =>
  import('../_runtime/motion-kit/Particles').then((module) => ({ default: module.Particles })),
);

/**
 * Las luciérnagas de toda la pieza: un lienzo fijo por delante del contenido
 * que no recibe toques (escuchan el dedo desde la ventana, huyen y vuelven).
 * El lienzo llega con el primer gesto o a los pocos segundos: mientras tanto,
 * la portada ya tiene las suyas en CSS. En modo ligero y en `minimo` no existe.
 */
export function Fireflies({
  lite,
  hold = false,
  children,
}: {
  lite: boolean;
  /** `true`: todavía no (la apertura de la invitación sigue en pantalla). */
  hold?: boolean;
  children: ReactNode;
}) {
  const level = useMotionLevel();
  const awake = useAwake(level !== 'minimo' && !lite && !hold, 9000);
  const particles = useRef<ParticlesHandle>(null);
  const bloomRef = useRef<HTMLDivElement>(null);

  const handle = useMemo<FliesHandle>(
    () => ({
      burst: (clientX, clientY) =>
        particles.current?.burst(clientX / window.innerWidth, clientY / window.innerHeight),
    }),
    [],
  );

  // Donde se toca, la noche se ilumina un momento (y las luciérnagas se apartan).
  useEffect(() => {
    const bloom = bloomRef.current;
    if (!bloom || !awake || typeof bloom.animate !== 'function') return;
    const onDown = (event: PointerEvent) => {
      const at = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      bloom.animate(
        [
          { opacity: 0, transform: `${at} scale(0.35)` },
          { opacity: 0.5, transform: `${at} scale(0.8)`, offset: 0.22 },
          { opacity: 0, transform: `${at} scale(1.25)` },
        ],
        { duration: level === 'cine' ? 1500 : 900, easing: 'cubic-bezier(0.1, 0.7, 0.1, 1)' },
      );
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, [awake, level]);

  return (
    <FliesContext.Provider value={handle}>
      {children}
      <Texture kind="grain" color="var(--jn-glow)" opacity={0.1} className="jn-grain" />
      {awake ? (
        <div className="jn-flies" aria-hidden="true">
          <Suspense fallback={null}>
            <Particles
              ref={particles}
              kind="fireflies"
              count={38}
              colors={FIREFLY_COLORS}
              interactive
            />
          </Suspense>
          <div ref={bloomRef} className="jn-flies__bloom" />
        </div>
      ) : null}
    </FliesContext.Provider>
  );
}

// ── El jardín de la portada: cinco capas, luna y luz ────────────────────────

const CSS_FLIES = Array.from({ length: 9 }, (_, index) => index);

/**
 * Fondo de la portada. Es decorativo (`aria-hidden`). Las cinco capas se
 * apartan con el scroll (lo hace el CSS con el avance `--p` de la escena) y, en
 * nivel `cine`, siguen la inclinación del teléfono o el mouse. Se mece y tiene
 * luciérnagas desde el primer pintado, sin esperar a JavaScript.
 */
export function Garden({ lite }: { lite: boolean }) {
  const level = useMotionLevel();
  const gardenRef = useRef<HTMLDivElement>(null);
  useTilt(gardenRef, { max: 16, smoothing: 0.08, disabled: lite || level !== 'cine' });
  return (
    <div ref={gardenRef} className="jn-garden" aria-hidden="true">
      <FoliageDefs />
      <div className="jn-garden__glow" />
      <Foliage />
      <div className="jn-garden__sparks">
        {CSS_FLIES.map((index) => (
          <i key={index} style={{ '--i': index } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

// ── La luciérnaga guía (elemento persistente) ───────────────────────────────

/**
 * La guía viaja por delante del contenido y cambia de estado en cada capítulo
 * (`data-chapter`). Va como primer hijo de `<main>`.
 */
export function Guide({ states }: { states: Readonly<Record<string, PersistentState>> }) {
  return (
    <Persistent states={states} layer="front" className="jn-guide" safe={{ top: 10, bottom: 12 }}>
      <Firefly />
    </Persistent>
  );
}

// ── Transición propia: la hoja ──────────────────────────────────────────────

/**
 * Pantallas de scroll de cada hoja. El capítulo que entra se monta sobre ella
 * (`--jn-lap` en el CSS): con cartel, poco más de media pantalla (el cartel
 * ocupa la de arriba); sin cartel, casi entero.
 */
const LEAF_TRAVEL = { card: 0.7, bare: 0.8, quick: 0.45 } as const;

/** Pantallas que el capítulo se monta sobre su hoja: las mismas que `--jn-lap` en `theme.css`. */
const LEAF_LAP = { card: 0.6, bare: 1, quick: 1 } as const;

const ORIGINS: readonly (readonly [number, number])[] = [
  [0.18, 0.82],
  [0.84, 0.3],
  [0.5, 0.12],
  [0.22, 0.4],
  [0.8, 0.78],
];

/**
 * Entre dos capítulos: una hoja crece girando hasta cubrir la pantalla con el
 * tono del capítulo que entra. `index` reparte el origen para que no nazca
 * siempre del mismo sitio; `play` la hace correr sola (capítulos cortos).
 *
 * Solo los actos grandes traen cartel (`title`): va en la mitad de arriba de la
 * hoja y sale con ella, porque el capítulo que entra ya asoma por debajo (el
 * CSS lo monta sobre la hoja: ver "La hoja y el capítulo que entra"). Sin
 * cartel, la hoja es solo el color y el capítulo llega casi entero con ella.
 */
export function Leaf({
  to,
  from,
  index = 0,
  play = false,
  title,
}: {
  to: Tone;
  from: Tone;
  index?: number;
  play?: boolean;
  /** Rótulo del capítulo que entra: se descubre dentro de la hoja (decorativo). */
  title?: string;
}) {
  const [originX, originY] = ORIGINS[index % ORIGINS.length] ?? [0.5, 0.5];
  const kind = title ? 'card' : play ? 'quick' : 'bare';
  const mark = useRef<HTMLSpanElement>(null);
  const cover = useRef({ width: 0, height: 0, at: 1 });

  // En cuanto la hoja cubre la pantalla, el capítulo que entra puede verse
  // (`data-covered`): no espera al final del tramo.
  const onProgress = useCallback(
    (progress: number) => {
      const stage = mark.current?.closest<HTMLElement>('.mk-st__stage');
      const root = stage?.parentElement;
      if (!stage || !root) return;
      let covered = progress >= 1;
      if (!covered && progress > 0.4) {
        const size = { width: stage.clientWidth, height: stage.clientHeight };
        if (cover.current.width !== size.width || cover.current.height !== size.height) {
          const clipAt = (at: number) =>
            transitionFrame('leaf', at, size, [originX, originY]).panel.clip ?? '';
          cover.current = { ...size, at: coverPoint(clipAt, size) };
        }
        covered = progress >= cover.current.at;
      }
      if (covered === 'covered' in root.dataset) return;
      if (covered) root.dataset.covered = '';
      else delete root.dataset.covered;
    },
    [originX, originY],
  );

  // Si se llega de un salto (un enlace, la barra de scroll), la hoja queda
  // arriba sin haber avanzado nunca: cuando el capítulo asoma y la hoja ya
  // terminó su tramo, cuenta como cubierta.
  useEffect(() => {
    const root = mark.current?.closest<HTMLElement>('.mk-st__stage')?.parentElement;
    const chapter = root?.nextElementSibling;
    if (!root || !chapter) return;
    const watcher = new IntersectionObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry?.isIntersecting) return;
      // La hoja acaba donde empieza el capítulo más lo que este se monta sobre
      // ella: se sabe con las medidas que ya trae el aviso, sin pedir otras.
      const screen = entry.rootBounds?.height ?? window.innerHeight;
      if (entry.boundingClientRect.top <= screen * (1 - LEAF_LAP[kind]) + 1) {
        root.dataset.covered = '';
      }
    });
    watcher.observe(chapter);
    return () => {
      watcher.disconnect();
      delete root.dataset.covered;
    };
  }, [kind]);

  return (
    <SceneTransition
      preset="leaf"
      mode={play ? 'play' : 'scrub'}
      travel={LEAF_TRAVEL[kind]}
      duration={0.75}
      to={toneColor(to)}
      from={toneColor(from)}
      accent="var(--jn-leaf)"
      origin={[originX, originY]}
      onProgress={onProgress}
      className={`jn-leaf jn-leaf--${kind}`}
    >
      <span ref={mark} hidden />
      {title ? (
        <div
          className="jn-card"
          aria-hidden="true"
          data-side={index % 2 === 0 ? 'left' : 'right'}
          data-size={title.length > 12 ? 'long' : title.length > 7 ? 'medium' : 'short'}
        >
          <Edge art="line" corner={index % 2 === 0 ? 'br' : 'bl'} layer={3} />
          <p>{title}</p>
          <Sprig />
        </div>
      ) : null}
    </SceneTransition>
  );
}

// ── Capítulos ──────────────────────────────────────────────────────────────

type EdgeSpec = EdgeProps;

interface ChapterProps {
  /** Nombre del capítulo: `data-chapter` (lo lee la guía) y `data-section`. */
  id: string;
  tone: Tone;
  className?: string;
  /** Id del título que nombra la sección, o un nombre accesible directo. */
  labelledBy?: string;
  label?: string;
  /** Matas en las esquinas (decorativas). */
  edges?: readonly EdgeSpec[];
  /**
   * Capítulo de una pantalla en flujo: su contenido va en `.jn-hold`, que el CSS
   * deja quieto un momento antes de la hoja siguiente.
   */
  hold?: boolean;
  children: ReactNode;
}

/** Un capítulo: su tono de noche y sus matas en los bordes. */
export function Chapter({
  id,
  tone,
  className,
  labelledBy,
  label,
  edges,
  hold = false,
  children,
}: ChapterProps) {
  const holdRef = useRef<HTMLDivElement>(null);

  // Si el contenido no cabe en una pantalla, no se puede dejar quieto (quedaría
  // cortado): se marca `data-tall` y el CSS lo deja en flujo normal.
  useEffect(() => {
    const box = holdRef.current;
    const section = box?.parentElement;
    if (!box || !section) return;
    const watcher = new ResizeObserver(() => {
      const tall = box.offsetHeight > window.innerHeight + 1;
      if (tall === 'tall' in section.dataset) return;
      if (tall) section.dataset.tall = '';
      else delete section.dataset.tall;
    });
    watcher.observe(box);
    return () => {
      watcher.disconnect();
      delete section.dataset.tall;
    };
  }, [hold]);

  return (
    <section
      className={className ? `jn-ch ${className}` : 'jn-ch'}
      data-chapter={id}
      data-section={id}
      data-tone={tone}
      data-hold={hold ? '' : undefined}
      aria-labelledby={labelledBy}
      aria-label={label}
    >
      {edges?.map((edge) => (
        <Edge key={`${edge.art}-${edge.corner}`} {...edge} />
      ))}
      {hold ? (
        <div ref={holdRef} className="jn-hold">
          {children}
        </div>
      ) : (
        children
      )}
    </section>
  );
}

// ── Transición entre piezas: cortina con forma de hoja ──────────────────────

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

// ── Controles: idioma, animaciones y sonido ─────────────────────────────────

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

// ── Nombres y textos escritos con luz ───────────────────────────────────────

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

/**
 * Un renglón que la luciérnaga escribe con el scroll: el CSS lo descubre de
 * izquierda a derecha con `--jn-w` (0 → 1) y lleva la luz en la punta.
 */
export function Written({ children }: { children: string }) {
  return (
    <span className="jn-written">
      <span className="jn-written__ink">{children}</span>
      <span className="jn-written__pen" aria-hidden="true" />
    </span>
  );
}

/**
 * Texto que la luz va encendiendo palabra por palabra, en orden. El texto está
 * entero y con su color desde el primer pintado: lo que cambia es un velo sobre
 * cada palabra (`--i` de `--n`), que el CSS retira con el avance de la escena.
 * Cada palabra es una caja entera (el espacio va fuera): así el velo no se
 * descoloca cuando la palabra cae al final del renglón.
 */
export function Lit({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className="jn-lit" style={{ '--n': words.length } as CSSProperties}>
      {words.map((word, index) => (
        <Fragment key={index}>
          <span style={{ '--i': index } as CSSProperties}>{word}</span>{' '}
        </Fragment>
      ))}
    </span>
  );
}

// ── Escena: la portada entre las ramas ──────────────────────────────────────

/** Fecha y hora del evento como se acostumbra en el idioma. */
export function eventDateLine(view: EventView, data: EventData, t: Translator): string {
  return t('hero.at', {
    date: view.date({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    time: view.time(data.time),
  });
}

interface HeroSceneProps {
  view: EventView;
  data: EventData;
  t: Translator;
  lite: boolean;
  /** Línea pequeña sobre los nombres. */
  tagline: string;
  /** La palabra o cifra gigante del claro y su remate en cursiva. */
  big: { text: string; flourish?: string; label?: string; ratio?: number };
  /** Pantallas que dura fijada. */
  length?: number;
  namesRef?: Ref<HTMLHeadingElement>;
  /** Invita a bajar (solo donde hay más abajo). */
  hint?: string;
  /** La fecha ya redactada (`eventDateLine`), si la pieza la calculó antes. */
  dateLine?: string;
}

/**
 * La portada. Fijada: las cinco capas de follaje se abren con el scroll, los
 * nombres se quedan atrás y en el claro aparece la cifra gigante. En flujo
 * normal (`minimo`), los nombres y la cifra van uno debajo del otro.
 */
export function HeroScene({
  view,
  data,
  t,
  lite,
  tagline,
  big,
  length = 1.5,
  namesRef,
  hint,
  dateLine,
}: HeroSceneProps) {
  const [open, setOpen] = useState(false);
  const place = view.text(data.place);
  return (
    <Pinned
      as="header"
      length={length}
      marks={[0.56]}
      smooth={0.1}
      chapter="hero"
      className="jn-hero"
      onStep={(step) => setOpen(step >= 1)}
    >
      <Garden lite={lite} />
      <div className="jn-hero__front">
        <Moon />
        <p className="jn-label jn-hero__tagline">{tagline}</p>
        <Names ref={namesRef} view={view} and={t('common.and')} />
        <p className="jn-hero__date">{dateLine ?? eventDateLine(view, data, t)}</p>
        {place ? <p className="jn-hero__place">{place}</p> : null}
        {hint ? (
          <p className="jn-hero__scroll" aria-hidden="true">
            <span>{hint}</span>
          </p>
        ) : null}
      </div>
      <div className="jn-hero__clearing">
        <BigWord
          text={big.text}
          flourish={big.flourish}
          label={big.label}
          weight={[300, 600]}
          ratio={big.ratio}
          when={open}
          className="jn-bigword"
        />
      </div>
    </Pinned>
  );
}

/** La fecha en cifras para el claro ("13/11/27") y el día con la hora como remate. */
export function bigDate(view: EventView, data: EventData, t: Translator, dateLine?: string) {
  return {
    text: view.date({ day: '2-digit', month: '2-digit', year: '2-digit' }).replace(/\//g, '.'),
    flourish: t('hero.dayAt', {
      weekday: view.date({ weekday: 'long' }),
      time: view.time(data.time),
    }),
    label: dateLine ?? eventDateLine(view, data, t),
    // Las cifras de la familia son angostas: la fecha puede ir más grande.
    ratio: 0.84,
  };
}

// ── Escena: la cuenta regresiva entre luciérnagas ───────────────────────────

/** Radio (px) del hueco que dejan las luciérnagas alrededor del dedo (se ajusta al ancho). */
const SCATTER_RADIUS = 200;
/** Cuánto tardan en empezar a volver después del último toque (ms). */
const SCATTER_HOLD_MS = 850;

/**
 * El enjambre huye del dedo: cada luciérnaga a menos de `SCATTER_RADIUS` se
 * aparta en línea recta hasta el borde de ese radio y deja un hueco alrededor
 * del toque; del susto se encienden todas. Al soltar, vuelven planeando (el CSS
 * pone las dos curvas). No pide cuadros: se mueve con cada
 * evento del puntero y solo mientras la escena está en pantalla.
 */
function useScatter(sceneRef: RefObject<HTMLDivElement | null>, enabled: boolean) {
  useEffect(() => {
    const scene = sceneRef.current;
    const svg = scene?.querySelector<SVGSVGElement>('.jn-swarm');
    if (!scene || !svg || !enabled) return;
    const flies = Array.from(svg.querySelectorAll<SVGGElement>('g'));
    const spots = flies.map((fly) => {
      const dot = fly.querySelector('circle');
      return { x: Number(dot?.getAttribute('cx')), y: Number(dot?.getAttribute('cy')) };
    });
    let visible = false;
    let timer = 0;
    let moved = false;

    const settle = () => {
      delete svg.dataset.scatter;
      for (const fly of flies) fly.style.translate = '';
      moved = false;
    };

    const push = (event: PointerEvent) => {
      if (!visible) return;
      // Con el mouse solo cuenta el clic; con el dedo, también el arrastre.
      if (event.type === 'pointermove' && event.pointerType === 'mouse' && event.buttons === 0) {
        return;
      }
      const matrix = svg.getScreenCTM();
      if (!matrix || matrix.a === 0 || matrix.d === 0) return;
      const radius = Math.min(SCATTER_RADIUS, window.innerWidth * 0.48);
      // No salen de la escena por arriba ni por abajo: la línea de la cuenta queda libre.
      const box = scene.getBoundingClientRect();
      let any = false;
      flies.forEach((fly, index) => {
        const spot = spots[index];
        if (!spot) return;
        const x = matrix.a * spot.x + matrix.e;
        const y = matrix.d * spot.y + matrix.f;
        const dx = x - event.clientX;
        const dy = y - event.clientY;
        const distance = Math.hypot(dx, dy);
        // Todas las que estaban dentro del radio salen hasta su borde (o un poco
        // más allá): alrededor del dedo queda un hueco limpio.
        const rim = radius * (0.96 + ((index * 7) % 5) * 0.06);
        if (distance >= rim) {
          if (fly.style.translate) fly.style.translate = '';
          return;
        }
        const away = rim - distance;
        const angle = distance < 1 ? index : Math.atan2(dy, dx);
        // El tope no es una raya: cada una se queda a su altura cerca del borde.
        const margin = 8 + ((index * 13) % 6) * 9;
        const toY = Math.min(
          box.bottom - margin,
          Math.max(box.top + margin, y + Math.sin(angle) * away),
        );
        fly.style.translate = `${((Math.cos(angle) * away) / matrix.a).toFixed(1)}px ${(
          (toY - y) /
          matrix.d
        ).toFixed(1)}px`;
        any = true;
      });
      if (!any && !moved) return;
      moved = true;
      svg.dataset.scatter = '';
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, SCATTER_HOLD_MS);
    };

    const watcher = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1]?.isIntersecting ?? false;
    });
    watcher.observe(scene);
    const options = { passive: true } as const;
    window.addEventListener('pointerdown', push, options);
    window.addEventListener('pointermove', push, options);
    return () => {
      watcher.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', push);
      window.removeEventListener('pointermove', push);
      settle();
    };
  }, [sceneRef, enabled]);
}

/**
 * Piel propia sobre `Countdown`: la cifra de días, gigante, dentro de un
 * enjambre de sesenta luciérnagas. Cada segundo se apaga una; al minuto vuelven.
 * El enjambre huye del dedo y vuelve. Las luciérnagas del lienzo no se llaman
 * aquí: amontonadas tapaban la línea de la cuenta.
 *
 * Sin movimiento (`minimo`), la biblioteca deja la cuenta en una línea: aquí se
 * conserva la cifra gigante de días, quieta, con el enjambre alrededor, y no se
 * invita a tocar.
 */
export function CountScene({ view, t, tone }: { view: EventView; t: Translator; tone: Tone }) {
  const target = view.startsAtMs;
  const left = useCountdown(target);
  const still = useMotionLevel() === 'minimo';
  const ref = useRef<HTMLDivElement>(null);
  useScatter(ref, !still);

  // Luces encendidas: tantas como segundos le quedan al minuto. Se apaga o se
  // enciende solo la que cambia (una clase en su `<g>`), sin tocar las demás.
  const lit = left && !left.done ? left.seconds : 60;
  useEffect(() => {
    ref.current?.querySelectorAll('.jn-swarm g').forEach((fly, index) => {
      fly.classList.toggle('jn-off', index >= lit);
    });
  }, [lit]);

  const labels = useMemo(
    () => ({
      days: t('countdown.days'),
      hours: t('countdown.hours'),
      minutes: t('countdown.minutes'),
      seconds: t('countdown.seconds'),
      done: t('countdown.done'),
    }),
    [t],
  );

  return (
    <Chapter
      id="countdown"
      tone={tone}
      className="jn-count"
      label={t('countdown.title')}
      edges={COUNT_EDGES}
      hold
    >
      <div ref={ref} className="jn-count__scene" data-still={still ? '' : undefined}>
        <Swarm />
        {still && !left?.done ? (
          <p className="jn-count__days" aria-hidden="true">
            <span>{left ? view.number(left.days) : '–'}</span>
            <small>{labels.days}</small>
          </p>
        ) : null}
        <KitCountdown target={target} skin="constellation" labels={labels} />
      </div>
      <p className="jn-count__lead" data-rise="">
        {t('countdown.title')}
      </p>
      {still ? null : (
        <p className="jn-count__touch" data-rise="">
          {t('countdown.touch')}
        </p>
      )}
    </Chapter>
  );
}

const COUNT_EDGES = [{ art: 'fern', corner: 'bl', layer: 2 }] as const;

// ── Escena: el camino hacia la luz ──────────────────────────────────────────

/**
 * El recorrido de la noche, fijado: se sube por un sendero a sangre, cada
 * lugar enciende su farol al llegar y la luz cálida del fondo crece hacia la
 * recepción. En flujo normal, los faroles van encendidos y los lugares en lista.
 */
export function PathScene({
  data,
  view,
  t,
  tone,
}: {
  data: EventData;
  view: EventView;
  t: Translator;
  tone: Tone;
}) {
  const count = data.venues.length;
  const [active, setActive] = useState(0);
  const marks = useMemo(
    () => Array.from({ length: Math.max(0, count - 1) }, (_, index) => (index + 1) / count),
    [count],
  );
  if (count === 0) return null;
  const note = view.text(data.sections.venues.note);
  const title = view.text(data.sections.venues.heading) || t('venues.title');
  return (
    <Chapter id="venues" tone={tone} className="jn-path" labelledBy="jn-venues-title">
      <Pinned
        as="div"
        className="jn-path__pin"
        length={Math.min(4, Math.max(1.2, count * 0.9))}
        marks={marks.length > 0 ? marks : ARMED}
        onStep={(step, { pinned }) => setActive(pinned ? Math.min(step, count - 1) : -1)}
      >
        <div
          className="jn-path__stage"
          style={{ '--n': count, '--jn-on': active < 0 ? count : active + 1 } as CSSProperties}
        >
          <div className="jn-path__warm" aria-hidden="true" />
          <div className="jn-path__art" aria-hidden="true">
            <div className="jn-path__glow" />
            <PathArt />
            {data.venues.map((venue, index) => {
              const spot = lanternSpot(index, count);
              return (
                <div
                  key={venue.id}
                  className="jn-path__lantern"
                  data-on={active < 0 || index <= active ? '' : undefined}
                  style={
                    {
                      '--x': spot.x,
                      '--y': spot.y,
                      '--s': spot.scale,
                    } as CSSProperties
                  }
                >
                  <Lantern />
                </div>
              );
            })}
          </div>
          <header className="jn-path__head">
            <p className="jn-label">{t('venues.lead')}</p>
            {/* El cartel de la hoja acaba de decir el título: aquí queda para lectores de pantalla. */}
            <h2 id="jn-venues-title" className="mk-sr">
              {title}
            </h2>
          </header>
          <ol className="jn-path__stops">
            {data.venues.map((venue, index) => (
              <li
                key={venue.id}
                className="jn-stop"
                data-active={active < 0 || index === active ? '' : undefined}
                data-side={index % 2 === 0 ? 'left' : 'right'}
              >
                <p className="jn-stop__kind">
                  <span className="jn-label">{t(`venues.${venue.kind}`)}</span>
                  {venue.time ? (
                    <span className="jn-stop__time">{view.time(venue.time)}</span>
                  ) : null}
                </p>
                <h3 className="jn-stop__name">{venue.name}</h3>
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
              </li>
            ))}
          </ol>
        </div>
      </Pinned>
      {note ? <p className="jn-path__note">{note}</p> : null}
    </Chapter>
  );
}

// ── Escena: la cinta de láminas ─────────────────────────────────────────────

/**
 * Cinta horizontal a sangre: las láminas, de tamaños y giros distintos, cruzan
 * la pantalla con el scroll. En flujo normal es un carrusel nativo (se desliza
 * con el dedo o con el teclado).
 */
export function Ribbon({
  items,
  label,
  children,
}: {
  items: readonly ReactNode[];
  label: string;
  /** Título de la escena: se queda quieto mientras pasa la cinta. */
  children?: ReactNode;
}) {
  return (
    <Pinned
      as="div"
      length={Math.min(3.4, Math.max(1.4, items.length * 0.42))}
      marks={ARMED}
      className="jn-ribbon"
    >
      {children}
      <div className="jn-ribbon__window" role="group" aria-label={label} tabIndex={0}>
        <ul className="jn-ribbon__track">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    </Pinned>
  );
}

/** La guirnalda del claro (re-exportada para las escenas de cada pieza). */
export { StringLights };

// ── El orden de la pieza: capítulos con su hoja en medio ────────────────────

export interface ChapterSpec {
  id: string;
  render: (tone: Tone) => ReactNode;
  /** Tono fijo (el claro final siempre es cálido). Si falta, se reparte por posición. */
  tone?: Tone;
  /** Capítulo corto: la hoja que lo trae corre sola en lugar de ir pegada al scroll. */
  play?: boolean;
  /** Rótulo que se descubre dentro de la hoja. */
  card?: string;
}

/**
 * Pinta los capítulos que quedaron (después de la portada) y pone una hoja
 * entre cada par: ningún cambio de capítulo se queda sin transición, aunque el
 * anfitrión apague o reordene secciones.
 */
export function sequence(chapters: readonly (ChapterSpec | null)[]): ReactNode[] {
  const list = chapters.filter((chapter): chapter is ChapterSpec => chapter !== null);
  const out: ReactNode[] = [];
  let previous: Tone = 'night';
  list.forEach((chapter, index) => {
    const tone = chapter.tone ?? toneAt(index + 1);
    // Cada capítulo va en su propio límite `Activity` (siempre visible): React
    // hidrata la portada primero y los capítulos después, por tandas cortas, en
    // lugar de toda la pieza en una sola tarea larga. No se usa `Suspense`: con
    // él el servidor mandaría cada capítulo aparte y sin JavaScript no se leería.
    out.push(
      <Activity key={chapter.id}>
        <Leaf from={previous} to={tone} index={index} play={chapter.play} title={chapter.card} />
        {chapter.render(tone)}
      </Activity>,
    );
    previous = tone;
  });
  return out;
}

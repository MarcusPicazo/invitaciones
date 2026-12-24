'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react';

import type { EventView } from '../_contract/event-view';
import type { Translator } from '../_contract/text';
import { onVisibleTick } from '../_runtime/motion-kit/clock';
import { Countdown } from '../_runtime/motion-kit/Countdown';
import { Curtain, type CurtainHandle } from '../_runtime/motion-kit/Curtain';
import { clamp } from '../_runtime/motion-kit/easings';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { Persistent, type PersistentState } from '../_runtime/motion-kit/Persistent';
import { SceneTransition } from '../_runtime/motion-kit/SceneTransition';
import { Texture } from '../_runtime/motion-kit/Texture';

import { Stroke, VeilRibbon } from './art';
import { brushMask } from './brush';
import { brushPath } from './motion';
import { numericDate, useSettled } from './shared';

/**
 * Las escenas que comparten las tres piezas de Velo: el velo que viaja, el
 * papel de fondo, el brochazo que cambia de capítulo, el avance propio de una
 * sección, la fecha gigante y la cuenta regresiva en hojas de papel.
 */

/** Colores de capítulo. Todos salen de la paleta (ver `[data-tone]` en `theme.css`). */
export type Tone = 'bg' | 'soft' | 'ink' | 'paint';

// ── El velo (elemento persistente) ────────────────────────────────────────────

/**
 * La franja de seda que acompaña toda la pieza. Va como primer hijo de la raíz;
 * cada capítulo (`data-chapter`) le da una postura. Queda detrás del contenido.
 */
export function Veil({ states }: { states: Readonly<Record<string, PersistentState>> }) {
  return (
    <Persistent
      className="vl-veilfix"
      states={states}
      safe={{ top: 0, right: 0, bottom: 0, left: 0 }}
    >
      <VeilRibbon />
    </Persistent>
  );
}

/**
 * El papel: una sola capa de grano fija a la pantalla, por encima de todo (como
 * el grano de una película): así la superficie es la misma en cada capítulo y
 * en cada brochazo. No recibe toques.
 */
export function Paper() {
  return (
    <div className="vl-paperfix" aria-hidden="true">
      <div>
        <Texture kind="grain" color="var(--vl-c-ink)" opacity={0.09} seed={7} />
      </div>
    </div>
  );
}

// ── El brochazo (transición entre capítulos) ──────────────────────────────────

/** El mismo alto mínimo con el que `Pinned` decide fijarse. */
const TALL = '(min-height: 500px)';
const readTall = () => window.matchMedia(TALL).matches;
function watchTall(onChange: () => void) {
  const query = window.matchMedia(TALL);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

interface CutProps {
  /** Color del capítulo que entra. El capítulo siguiente debe llevar el mismo `data-tone`. */
  to: Tone;
  /** Color del capítulo que sale. */
  from: Tone;
  /** El capítulo anterior es una escena fijada: sigue quieta debajo mientras la pintan. */
  hold?: boolean;
  id?: string;
  /** Composición del título dentro del brochazo. */
  align?: 'left' | 'right' | 'center';
  /** Número del capítulo: una cifra enorme en línea fina, detrás del título. */
  mark?: string;
  /**
   * Variante de composición del título (`data-look`): dónde va la cifra y si el
   * contenido del capítulo entra con él. Los estilos viven en cada pieza.
   */
  look?: string;
  /** Los hijos van sueltos sobre la pintura (sin caja de título ni pincelada). */
  bare?: boolean;
  /**
   * Lugar del capítulo en la pieza (1, 2, 3…). Cada brochazo pasa por encima de
   * lo que el capítulo anterior subió hasta su título (`data-vl-order`, ver `theme.css`).
   */
  order?: number;
  /** El título del capítulo que entra: llega ya pintado. */
  children?: ReactNode;
}

/**
 * Cambio de capítulo de Velo: `SceneTransition` con `brush`, en la variación
 * de la colección. La biblioteca pone el tramo de scroll, el nivel y el
 * respaldo (fundido de 200 ms con movimiento reducido); la máscara es nuestra:
 * cinco brochazos curvos que van y vienen (`brushPath`), con una aguada más
 * clara que se adelanta a la pintura.
 */
export function Cut({
  to,
  from,
  hold = false,
  id,
  align = 'left',
  mark,
  look,
  bare = false,
  order,
  children,
}: CutProps) {
  const level = useMotionLevel();
  // En pantallas muy bajas las escenas no se fijan (`Pinned`): tampoco hay nada que sostener.
  const tall = useSyncExternalStore(watchTall, readTall, () => true);
  const washRef = useRef<HTMLSpanElement>(null);
  const paintRef = useRef<HTMLDivElement>(null);

  const paint = useCallback((progress: number) => {
    const layer = paintRef.current;
    const wash = washRef.current;
    const stage = layer?.parentElement;
    if (!layer || !wash || !stage) return;
    // El capítulo que sigue sabe cuánto falta de pintura: lo que sube hasta su
    // título (`vl-up`) aparece cuando el brochazo ya pasó por ahí.
    const next = stage.parentElement?.parentElement?.nextElementSibling;
    if (next instanceof HTMLElement) next.style.setProperty('--vl-cut', progress.toFixed(3));
    if (progress >= 1) {
      layer.style.clipPath = 'none';
      wash.style.clipPath = 'none';
      return;
    }
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    layer.style.clipPath = brushPath(progress, width, height, 1);
    wash.style.clipPath = brushPath(Math.min(1, progress * 1.05 + 0.07), width, height, 4);
  }, []);

  // Al apagar el movimiento la transición deja de avisar: se limpian los recortes.
  useEffect(() => {
    if (level !== 'minimo') return;
    paintRef.current?.style.removeProperty('clip-path');
    washRef.current?.style.removeProperty('clip-path');
    const next = paintRef.current?.closest('.vl-cut')?.nextElementSibling;
    if (next instanceof HTMLElement) next.style.removeProperty('--vl-cut');
  }, [level]);

  return (
    <SceneTransition
      id={id}
      className={order ? `vl-cut vl-o${order}` : 'vl-cut'}
      preset="brush"
      travel={0.75}
      hold={hold && tall}
      smooth={0.1}
      to={`var(--vl-tone-${to})`}
      from={`var(--vl-tone-${from})`}
      onProgress={paint}
    >
      <span ref={washRef} className="vl-cut-wash" aria-hidden="true" />
      <div ref={paintRef} className={`vl-cut-paint vl-t-${to}`} data-align={align} data-look={look}>
        {bare ? (
          children
        ) : children ? (
          <div className="vl-cut-body">
            {mark ? (
              <span className="vl-cut-num" aria-hidden="true">
                {mark}
              </span>
            ) : null}
            <Stroke className="vl-cut-swash" />
            {children}
          </div>
        ) : null}
      </div>
    </SceneTransition>
  );
}

// ── La cortina de pincelada (saltos del índice) ───────────────────────────────

/**
 * La cortina de pincelada, montada un instante después de hidratar (ver
 * `useSettled`). Vive en su propio componente para que esa espera no vuelva a
 * pintar toda la pieza.
 */
export function BrushCurtain({
  curtainRef,
  className,
  children,
}: {
  curtainRef: RefObject<CurtainHandle | null>;
  className?: string;
  children?: ReactNode;
}) {
  const settled = useSettled();
  if (!settled) return null;
  return (
    <Curtain ref={curtainRef} variant="mask" mask={brushMask} className={className}>
      {children}
    </Curtain>
  );
}

// ── Avance propio de una sección ──────────────────────────────────────────────

type ScrubTag = 'section' | 'div' | 'li' | 'figure' | 'ol' | 'nav';

type ScrubProps = Omit<ComponentPropsWithoutRef<'div'>, 'ref'> & { as?: ScrubTag };

/**
 * Una sección que conoce su avance por la pantalla, sin fijarse.
 *
 * Escribe dos variables mientras se ve (con el reloj único de la biblioteca):
 * `--v` va de 0 (asoma por abajo) a 1 (ya salió por arriba) y `--t` de 0 a 1
 * conforme su interior cruza una línea al 62 % de la pantalla (por dónde va la
 * lectura). Con movimiento, lleva `data-vl-live`; sin él no hace nada y el CSS
 * deja el estado final.
 */
export function Scrub({ as = 'div', children, ...rest }: ScrubProps) {
  const level = useMotionLevel();
  const ref = useRef<HTMLDivElement>(null);
  const Tag = as as 'div';

  useEffect(() => {
    const element = ref.current;
    if (!element || level === 'minimo') return;
    let last = '';
    const measure = () => {
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      const through = clamp((viewport - rect.top) / (viewport + rect.height)).toFixed(3);
      const read = clamp((viewport * 0.62 - rect.top) / Math.max(1, rect.height)).toFixed(3);
      const key = `${through}|${read}`;
      if (key === last) return;
      last = key;
      element.style.setProperty('--v', through);
      element.style.setProperty('--t', read);
    };
    // Al montar no se mide (medir cada sección obliga al navegador a maquetar la
    // página una vez por cada una, en pleno arranque): se parte de cero, que es lo
    // cierto para lo que queda abajo, y el reloj mide al acercarse a la pantalla.
    element.style.setProperty('--v', '0');
    element.style.setProperty('--t', '0');
    element.dataset.vlLive = '';
    const stop = onVisibleTick(element, measure);
    return () => {
      stop();
      delete element.dataset.vlLive;
      element.style.removeProperty('--v');
      element.style.removeProperty('--t');
    };
  }, [level]);

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}

// ── La fecha gigante ──────────────────────────────────────────────────────────

/**
 * La fecha en cifras, un renglón por cifra, a todo el ancho ("05 / 22 / 27" en
 * el orden del idioma). Con `label`, los lectores de pantalla leen la fecha
 * completa; sin él es un adorno (la fecha ya está escrita en otro sitio).
 */
export function BigDate({ view, label }: { view: EventView; label?: string }) {
  const parts = numericDate(view).split(' · ');
  return (
    <p className="vl-bigdate" aria-hidden={label ? undefined : true}>
      {label ? <span className="mk-sr">{label}</span> : null}
      {parts.map((part, index) => (
        <span
          key={index}
          className="vl-bigdate-n"
          data-mid={index === 1 ? '' : undefined}
          style={{ '--i': index } as CSSProperties}
          aria-hidden="true"
        >
          {part}
        </span>
      ))}
    </p>
  );
}

// ── La cuenta regresiva ───────────────────────────────────────────────────────

/** Cuenta regresiva de Velo: hojas de papel de un calendario de taco (`pages`). */
export function Dial({ view, t }: { view: EventView; t: Translator }) {
  return (
    <Countdown
      className="vl-dial"
      target={view.startsAtMs}
      skin="pages"
      labels={{
        days: (value) => t.plural('countdown.unit.days', value),
        hours: (value) => t.plural('countdown.unit.hours', value),
        minutes: (value) => t.plural('countdown.unit.minutes', value),
        seconds: (value) => t.plural('countdown.unit.seconds', value),
        done: t('countdown.done'),
        soon: t('countdown.soon'),
      }}
    />
  );
}

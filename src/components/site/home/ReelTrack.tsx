'use client';

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
} from 'react';

import { createPortal } from 'react-dom';

import { Track } from '@/collections/_runtime/motion-kit/Track';
import { Link } from '@/i18n/navigation';
import { setLastFocus, type FocusParticles } from '@/lib/site/last-focus';
import type { LiveAccent } from '@/lib/site/live-accent';

import { setLiveAccent } from '../LiveAccent';
import { LivePhone, type LivePhonePoster } from '../LivePhone';
import { useSiteMotionLevel } from '../SiteMotion';

/**
 * La banda del reel.
 *
 * - Es un `Track` de la biblioteca de movimiento: en escritorio (`cine`) se fija
 *   y el scroll vertical la mueve a lo ancho; en celular (y en `suave`) es scroll
 *   horizontal nativo con inercia y `scroll-snap`. El margen lateral de la pista
 *   es media pantalla menos medio teléfono: así cada parada queda **al centro**.
 * - La colección que llega al centro re-tiñe el sitio y, un instante después,
 *   reproduce su apertura (pieza viva); las demás vuelven a su póster. El cupo
 *   de piezas vivas lo lleva `LivePhone`.
 * - Con ratón también se arrastra (con inercia); con teclado, flechas sobre la
 *   pista y los botones anterior/siguiente.
 * - Tocar un teléfono abre su demo tras una cortina del color de la colección;
 *   "Personalize" abre el Estudio con ella.
 * - Animaciones apagadas o movimiento reducido: lista vertical, solo pósters.
 */
export interface ReelItem {
  slug: string;
  name: string;
  tagline: string;
  /** Demo a pantalla completa (y la que se monta dentro del teléfono). */
  href: string;
  frameTitle: string;
  poster?: LivePhonePoster;
  accent: LiveAccent;
  particles: FocusParticles;
  openLabel: string;
  personalizeLabel: string;
  /** Solo en la primera colección de cada grupo. */
  group?: { numeral: string; label: string };
}

interface ReelTrackProps {
  items: readonly ReelItem[];
  labels: { track: string; previous: string; next: string; hint: string; personalize: string };
}

/** La pieza viva espera a que la banda se detenga en una colección. */
const SETTLE_MS = 320;
const DRAG_START_PX = 6;
/** Cuánto sigue la banda después de soltarla (ms de la velocidad final). */
const INERTIA_MS = 260;
const LEAVE_MS = 380;
const subscribeNothing = () => () => {};

export function ReelTrack({ items, labels }: ReelTrackProps) {
  const level = useSiteMotionLevel();
  const moves = level !== 'minimo';
  const rootRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [settled, setSettled] = useState(0);
  const [inView, setInView] = useState(false);
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
  const drag = useRef<{ startX: number; lastX: number; lastT: number; v: number; moved: boolean }>(
    null,
  );
  const suppressClick = useRef(false);

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // La colección en foco re-tiñe el sitio y queda como "la última en foco".
  useEffect(() => {
    const item = items[active];
    if (!item || !inView || !moves) return;
    setLiveAccent(item.accent);
    setLastFocus({ kind: item.particles, colors: [item.accent.accent, '#F2ECE2'] });
  }, [active, inView, moves, items]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(active), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [active]);

  // Al volver con "atrás" (bfcache), la cortina de salida ya no debe tapar nada.
  useEffect(() => {
    const reset = () => {
      if (coverRef.current) delete coverRef.current.dataset.state;
    };
    window.addEventListener('pageshow', reset);
    return () => window.removeEventListener('pageshow', reset);
  }, []);

  const viewport = () => rootRef.current?.querySelector<HTMLElement>('.mk-track__viewport');
  const pinned = () =>
    rootRef.current?.querySelector<HTMLElement>('.mk-track')?.dataset.mode === 'pinned';

  /** Mueve la banda `delta` px (positivo: hacia la siguiente). */
  const moveBy = (delta: number) => {
    if (pinned()) window.scrollBy({ top: delta, behavior: 'instant' });
    else {
      const element = viewport();
      if (element) element.scrollLeft += delta;
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button')) return;
    drag.current = {
      startX: event.clientX,
      lastX: event.clientX,
      lastT: event.timeStamp,
      v: 0,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const root = rootRef.current;
    if (!state || !root) return;
    if (!state.moved) {
      if (Math.abs(event.clientX - state.startX) < DRAG_START_PX) return;
      state.moved = true;
      root.dataset.arrastra = '';
      root.setPointerCapture(event.pointerId);
    }
    const dx = event.clientX - state.lastX;
    const dt = Math.max(1, event.timeStamp - state.lastT);
    state.v = state.v * 0.6 + (-dx / dt) * 0.4;
    state.lastX = event.clientX;
    state.lastT = event.timeStamp;
    moveBy(-dx);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    const root = rootRef.current;
    drag.current = null;
    if (!state?.moved || !root) return;
    suppressClick.current = true;
    window.setTimeout(() => (suppressClick.current = false), 80);
    if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId);
    const throwPx = state.v * INERTIA_MS;
    if (pinned()) {
      window.scrollBy({ top: throwPx, behavior: 'smooth' });
      delete root.dataset.arrastra;
      return;
    }
    // Nativa: aterriza con suavidad en la parada más cercana a donde iba.
    const element = viewport();
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.st-reel__item'));
    if (!element || cards.length === 0) {
      delete root.dataset.arrastra;
      return;
    }
    const first = cards[0]?.offsetLeft ?? 0;
    const wanted = element.scrollLeft + throwPx;
    const stop = cards
      .map((card) => card.offsetLeft - first)
      .reduce((best, left) => (Math.abs(left - wanted) < Math.abs(best - wanted) ? left : best), 0);
    element.scrollTo({ left: stop, behavior: 'smooth' });
    window.setTimeout(() => delete root.dataset.arrastra, 520);
  };

  /** Abre la demo tras una cortina del color de la colección. */
  const open = (event: MouseEvent<HTMLAnchorElement>, item: ReelItem) => {
    if (suppressClick.current) {
      event.preventDefault();
      return;
    }
    const cover = coverRef.current;
    if (!moves || !cover) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    cover.style.setProperty('--st-salida', item.accent.accent);
    cover.dataset.state = 'play';
    window.setTimeout(() => window.location.assign(item.href), LEAVE_MS);
  };

  const cards = items.map((item, index) => (
    <ReelCard
      key={item.slug}
      item={item}
      position={`${String(index + 1).padStart(2, '0')}/${String(items.length).padStart(2, '0')}`}
      active={moves && index === active}
      live={moves && inView && index === active && index === settled}
      personalize={labels.personalize}
      onOpen={open}
    />
  ));

  return (
    <div
      ref={rootRef}
      className="st-reel__banda"
      data-modo={moves ? 'banda' : 'lista'}
      onPointerDown={moves ? onPointerDown : undefined}
      onPointerMove={moves ? onPointerMove : undefined}
      onPointerUp={moves ? endDrag : undefined}
      onPointerCancel={moves ? endDrag : undefined}
      onDragStart={(event) => event.preventDefault()}
    >
      {moves ? (
        <Track
          label={labels.track}
          labels={{ previous: labels.previous, next: labels.next, hint: labels.hint }}
          onIndexChange={setActive}
        >
          {cards}
        </Track>
      ) : (
        <ul className="st-reel__lista" aria-label={labels.track}>
          {cards.map((card) => (
            <li key={card.key}>{card}</li>
          ))}
        </ul>
      )}
      {/* Cubre toda la ventana: cuelga del documento, no de la sección (que se contiene sola). */}
      {mounted
        ? createPortal(
            <span ref={coverRef} className="st-reel__salida" aria-hidden="true" />,
            document.body,
          )
        : null}
    </div>
  );
}

function ReelCard({
  item,
  position,
  active,
  live,
  personalize,
  onOpen,
}: {
  item: ReelItem;
  position: string;
  active: boolean;
  live: boolean;
  personalize: string;
  onOpen: (event: MouseEvent<HTMLAnchorElement>, item: ReelItem) => void;
}) {
  return (
    <article
      className="st-reel__item"
      data-activa={active ? '' : undefined}
      data-slug={item.slug}
      style={{ '--st-item': item.accent.accent } as CSSProperties}
    >
      <p className="st-reel__grupo" aria-hidden={item.group ? undefined : true}>
        {item.group ? (
          <>
            <span className="st-reel__numeral voz-serif" aria-hidden="true">
              {item.group.numeral}
            </span>
            <span className="voz-mono">{item.group.label}</span>
          </>
        ) : null}
      </p>
      <a
        className="st-reel__abre"
        href={item.href}
        aria-label={item.openLabel}
        draggable={false}
        onClick={(event) => onOpen(event, item)}
      >
        <span className="st-reel__velo velo-vivo" aria-hidden="true" />
        <LivePhone
          src={item.href}
          title={item.frameTitle}
          poster={item.poster}
          live={live}
          autoEnter
          interactive={false}
          sizes="(min-width: 768px) 280px, 62vw"
        />
      </a>
      <div className="st-reel__pie">
        <p className="st-reel__num voz-mono" aria-hidden="true">
          {position}
        </p>
        <h3 className="st-reel__nombre voz-serif">{item.name}</h3>
        <p className="st-reel__linea">{item.tagline}</p>
        <Link
          href={{ pathname: '/estudio/[collection]', params: { collection: item.slug } }}
          className="st-reel__personaliza voz-mono"
          aria-label={item.personalizeLabel}
          draggable={false}
        >
          {personalize}
          <span aria-hidden="true"> →</span>
        </Link>
      </div>
    </article>
  );
}

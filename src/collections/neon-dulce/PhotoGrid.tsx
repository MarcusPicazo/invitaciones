'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';

import type { Translator } from '../_contract/text';
import { useFinePointer } from '../_runtime';
import { loadKitGsap } from '../_runtime/motion-kit/clock';
import { lockScroll } from '../_runtime/motion-kit/internal';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { useSound } from '../_runtime/motion-kit/Sound';

import { Plate, SecretArt } from './art';
import './grid.css';

import {
  clampZoom,
  gridLayout,
  panTo,
  secretIndex,
  tileContent,
  tileCount,
  tilePlate,
  tilePosition,
  type GridLayout,
  type Point,
} from './grid.logic';

export interface GridPhoto {
  src: string;
  alt: string;
}

interface PhotoGridProps {
  /** Fotos del anfitrión (hasta 12). Lo que falte se llena con láminas de la colección. */
  photos: readonly GridPhoto[];
  t: Translator;
  lite: boolean;
  /** Nombre accesible de cada lámina de muestra, por número. */
  plateLabel?: (number: number) => string;
  /** Rótulo visible cuando todo son láminas de muestra ("Imagen de muestra"). */
  sampleLabel?: string;
}

type Gsap = Awaited<ReturnType<typeof loadKitGsap>>['gsap'];
type DraggableClass = (typeof import('gsap/Draggable'))['Draggable'];

interface GridApi {
  zoomBy: (factor: number) => void;
  panBy: (dx: number, dy: number) => void;
  goTo: (index: number, zoom: number) => void;
  enable: (on: boolean) => void;
}

/** Lo que cabe en el muro quieto: 3 × 4 en celular, 6 × 2 en escritorio. */
const WALL = 12;

/**
 * Muro de fotos de Neón Dulce.
 *
 * - Sin JavaScript, con movimiento mínimo y en modo ligero es una cuadrícula
 *   quieta de 12 fotos o láminas.
 * - Cuando la pieza despierta se vuelve un plano sin fin (hasta 60 mosaicos que
 *   dan la vuelta) que se arrastra con inercia y se acerca o se aleja. Tocar
 *   una foto la trae al centro y la agranda.
 * - En pantallas táctiles el muro no roba el scroll: se toca para bloquearlo a
 *   pantalla completa y se sale con "Volver al scroll".
 * - Uno de los mosaicos es la lámina secreta, lejos del punto de partida. Para
 *   quien no puede arrastrar hay flechas, botones y "Dame una pista".
 */
export function PhotoGrid({ photos, t, lite, plateLabel, sampleLabel }: PhotoGridProps) {
  const level = useMotionLevel();
  const finePointer = useFinePointer();
  const { playCue } = useSound();
  const shellRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);
  const tools = useRef<{ gsap: Gsap; Draggable: DraggableClass } | null>(null);
  const camera = useRef<{ pan: Point; zoom: number }>({ pan: { x: 0, y: 0 }, zoom: 1 });
  const api = useRef<GridApi | null>(null);
  const reveal = useRef<() => void>(() => {});

  const [layout, setLayout] = useState<GridLayout | null>(null);
  const [locked, setLocked] = useState(false);
  const [found, setFound] = useState(false);

  const moving = level !== 'minimo' && !lite;
  const live = moving ? layout : null;
  const draggable = finePointer || locked;

  useEffect(() => {
    reveal.current = () => {
      if (found) return;
      setFound(true);
      playCue('chime');
    };
  }, [found, playCue]);

  // El arrastre se pide cuando el muro se acerca a la pantalla (y la pieza ya despertó).
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !moving) return;
    let alive = true;
    let resize: ResizeObserver | undefined;
    const measure = () => {
      const box = view.getBoundingClientRect();
      if (box.width < 1 || box.height < 1) return;
      const next = gridLayout({ width: box.width, height: box.height });
      setLayout((current) =>
        current &&
        current.cols === next.cols &&
        current.rows === next.rows &&
        current.cell === next.cell &&
        current.zoomMin === next.zoomMin
          ? current
          : next,
      );
    };
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        watcher.disconnect();
        void Promise.all([
          loadKitGsap(),
          import('gsap/Draggable'),
          import('gsap/InertiaPlugin'),
        ]).then(([{ gsap }, { Draggable }, { InertiaPlugin }]) => {
          if (!alive) return;
          gsap.registerPlugin(Draggable, InertiaPlugin);
          tools.current = { gsap, Draggable };
          measure();
          resize = new ResizeObserver(measure);
          resize.observe(view);
        });
      },
      { rootMargin: '60% 0px' },
    );
    watcher.observe(view);
    return () => {
      alive = false;
      watcher.disconnect();
      resize?.disconnect();
    };
  }, [moving]);

  // El plano vivo: un "proxy" invisible recibe el arrastre y de ahí sale el paneo.
  useEffect(() => {
    const kit = tools.current;
    const view = viewRef.current;
    const plane = planeRef.current;
    if (!live || !kit || !view || !plane) return;
    const { gsap, Draggable } = kit;
    const state = camera.current;
    state.zoom = clampZoom(state.zoom, live);
    const tiles = Array.from(plane.children) as HTMLElement[];
    const proxy = document.createElement('div');

    const paint = () => {
      plane.style.transform = `scale(${state.zoom.toFixed(4)})`;
      tiles.forEach((tile, index) => {
        const at = tilePosition(index, state.pan, live);
        tile.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
      });
    };
    const toProxy = () => {
      gsap.set(proxy, { x: state.pan.x * state.zoom, y: state.pan.y * state.zoom });
    };
    const fromProxy = () => {
      state.pan.x = Number(gsap.getProperty(proxy, 'x')) / state.zoom;
      state.pan.y = Number(gsap.getProperty(proxy, 'y')) / state.zoom;
      paint();
    };
    const glide = (pan: Point, zoom: number, seconds: number) => {
      gsap.killTweensOf(proxy);
      gsap.to(state.pan, { ...pan, duration: seconds, ease: 'mk.expo', overwrite: true });
      gsap.to(state, {
        zoom: clampZoom(zoom, live),
        duration: seconds,
        ease: 'mk.expo',
        overwrite: true,
        onUpdate: () => {
          toProxy();
          paint();
        },
      });
    };

    toProxy();
    const drag = new Draggable(proxy, {
      type: 'x,y',
      trigger: view,
      inertia: true,
      minimumMovement: 6,
      throwResistance: level === 'suave' ? 4000 : 1400,
      onPress: () => {
        gsap.killTweensOf(state.pan);
        gsap.killTweensOf(state);
        toProxy();
        drag.update();
      },
      onDrag: fromProxy,
      onThrowUpdate: fromProxy,
      onClick: () => {
        const target = drag.pointerEvent?.target;
        const tile = target instanceof Element ? target.closest<HTMLElement>('[data-tile]') : null;
        if (!tile) return;
        const index = Number(tile.dataset.tile);
        if (tile.dataset.secret !== undefined) reveal.current();
        const at = tilePosition(index, state.pan, live);
        const centered = Math.hypot(at.x, at.y) < 4;
        glide(panTo(index, state.pan, live), centered && state.zoom > 1.2 ? 1 : 1.5, 0.7);
      },
    });

    const onWheel = (event: WheelEvent) => {
      // Rueda con Ctrl (o pellizco en el trackpad) acerca; a pantalla completa, siempre.
      if (!event.ctrlKey && !view.closest('[data-locked]')) return;
      event.preventDefault();
      glide(state.pan, state.zoom * (1 - Math.max(-0.4, Math.min(0.4, event.deltaY * 0.004))), 0.2);
    };
    view.addEventListener('wheel', onWheel, { passive: false });

    api.current = {
      zoomBy: (factor) => glide(state.pan, state.zoom * factor, 0.45),
      panBy: (dx, dy) => glide({ x: state.pan.x + dx, y: state.pan.y + dy }, state.zoom, 0.45),
      goTo: (index, zoom) => glide(panTo(index, state.pan, live), zoom, 1.1),
      enable: (on) => {
        drag.enabled(on);
      },
    };
    paint();
    return () => {
      view.removeEventListener('wheel', onWheel);
      gsap.killTweensOf(state);
      gsap.killTweensOf(state.pan);
      drag.kill();
      api.current = null;
    };
  }, [live, level]);

  // En táctil el arrastre solo existe con el muro bloqueado: así no roba el scroll.
  useEffect(() => {
    api.current?.enable(draggable);
  }, [draggable, live]);

  // Bloqueado: sin scroll de página; Escape o salir de pantalla completa lo suelta.
  useEffect(() => {
    if (!locked) return;
    const release = lockScroll();
    const onFullscreen = () => {
      if (!document.fullscreenElement) setLocked(false);
    };
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => {
      release();
      document.removeEventListener('fullscreenchange', onFullscreen);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    };
  }, [locked]);

  const lock = useCallback((on: boolean) => {
    setLocked(on);
    // Pantalla completa de verdad donde exista; si no, el muro fijo ya tapa la ventana.
    if (on) void shellRef.current?.requestFullscreen?.().catch(() => {});
    viewRef.current?.focus({ preventScroll: true });
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const grid = api.current;
    if (!grid || !live) return;
    const step = live.cell * 0.75;
    const pans: Record<string, readonly [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    const pan = pans[event.key];
    if (pan) grid.panBy(pan[0], pan[1]);
    else if (event.key === '+' || event.key === '=') grid.zoomBy(1.25);
    else if (event.key === '-') grid.zoomBy(0.8);
    else if (event.key === 'Escape' && locked) lock(false);
    else return;
    event.preventDefault();
  };

  const wall = Array.from({ length: WALL }, (_, index) => photos[index]);
  const allSample = photos.length === 0;
  /** Foto del espacio `slot` o, si no hay, la lámina de muestra `plate`. */
  const content = (slot: number, labelled: boolean, plate = slot) => {
    const photo = wall[slot];
    return photo ? (
      // eslint-disable-next-line @next/next/no-img-element -- las piezas no dependen de Next
      <img
        src={photo.src}
        alt={labelled ? photo.alt : ''}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
    ) : (
      <Plate index={plate} title={labelled && plateLabel ? plateLabel(slot + 1) : undefined} />
    );
  };
  const secret = live ? secretIndex(live) : -1;

  return (
    <div className="nd-grid" data-rise-skip="">
      <div
        ref={shellRef}
        className="nd-grid__shell"
        data-live={live ? '' : undefined}
        data-locked={locked ? '' : undefined}
        data-found={found ? '' : undefined}
      >
        <div
          ref={viewRef}
          className="nd-grid__view"
          role="group"
          aria-label={live ? t('gallery.area') : t('gallery.title')}
          tabIndex={live ? 0 : undefined}
          data-cursor={live ? '' : undefined}
          onKeyDown={onKeyDown}
        >
          {live ? (
            <div
              ref={planeRef}
              className="nd-grid__plane"
              style={{ '--nd-cell': `${live.cell}px` } as CSSProperties}
              aria-hidden="true"
            >
              {Array.from({ length: tileCount(live) }, (_, index) =>
                index === secret ? (
                  <button
                    key="secret"
                    type="button"
                    tabIndex={-1}
                    className="nd-tile nd-tile--secret"
                    data-tile={index}
                    data-secret=""
                  >
                    <span className="nd-tile__cover">{t('secret.cover')}</span>
                    <span className="nd-tile__prize">
                      <SecretArt />
                      <span>{t('secret.label')}</span>
                    </span>
                  </button>
                ) : (
                  <button
                    key={index}
                    type="button"
                    tabIndex={-1}
                    className="nd-tile"
                    data-tile={index}
                  >
                    {content(tileContent(index, live, WALL), false, tilePlate(index, live))}
                  </button>
                ),
              )}
            </div>
          ) : (
            <ul className="nd-grid__wall">
              {wall.map((_, index) => (
                <li key={index} className="nd-tile">
                  {content(index, true)}
                </li>
              ))}
              {/* Solo con movimiento mínimo: la lámina secreta, a un toque. */}
              <li className="nd-tile nd-tile--secret nd-grid__still-secret">
                <button
                  type="button"
                  aria-pressed={found}
                  aria-label={t('secret.open')}
                  onClick={() => reveal.current()}
                >
                  <span className="nd-tile__cover">{t('secret.cover')}</span>
                  <span className="nd-tile__prize">
                    <SecretArt />
                    <span>{t('secret.label')}</span>
                  </span>
                </button>
              </li>
            </ul>
          )}
        </div>

        {allSample && sampleLabel ? <p className="nd-grid__tag">{sampleLabel}</p> : null}

        {live && !draggable ? (
          <button type="button" className="nd-grid__explore" onClick={() => lock(true)}>
            <span>{t('gallery.explore')}</span>
          </button>
        ) : null}

        {live ? (
          <div className="nd-grid__bar">
            <button
              type="button"
              aria-label={t('gallery.zoomOut')}
              onClick={() => api.current?.zoomBy(0.8)}
            >
              −
            </button>
            <button
              type="button"
              aria-label={t('gallery.zoomIn')}
              onClick={() => api.current?.zoomBy(1.25)}
            >
              +
            </button>
            {found ? null : (
              <button
                type="button"
                className="nd-grid__wide"
                onClick={() => api.current?.goTo(secret, 1)}
              >
                {t('secret.hint')}
              </button>
            )}
            <button type="button" className="nd-grid__wide" onClick={() => lock(!locked)}>
              {t(locked ? 'gallery.unlock' : 'gallery.lock')}
            </button>
          </div>
        ) : null}
      </div>

      <div className="nd-grid__found" role="status">
        {found ? (
          <>
            <p className="nd-secret__title">{t('secret.title')}</p>
            <p className="nd-small">{t('secret.text')}</p>
          </>
        ) : null}
      </div>
    </div>
  );
}

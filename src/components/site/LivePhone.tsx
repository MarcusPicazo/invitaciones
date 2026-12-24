'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

import { liveSlots } from '@/lib/site/live-slots';

import { useSiteMotionLevel } from './SiteMotion';

/**
 * `LivePhone` · un teléfono con una pieza viva dentro.
 *
 * Primero pinta el **póster** (la miniatura de la colección, en el HTML del
 * servidor). La pieza viva es la demo real en un `<iframe>` y solo se monta
 * cuando se le pide; al salir se desmonta y vuelve el póster ("se congela").
 * Un gestor compartido (`src/lib/site/live-slots.ts`) garantiza que nunca haya
 * más piezas vivas que el máximo: 2 en celular, 3 en escritorio, 1 con equipo
 * modesto. Si entra una de más, la más antigua vuelve a su póster.
 *
 * ```tsx
 * // Reel: viva mientras esté centrada en pantalla.
 * <LivePhone src={demoHref(locale, slug, 'invitation')} title={…} poster={poster} when="visible" autoEnter />
 * // Catálogo: viva al pasar el cursor o al recibir foco (en táctil, al centrarse).
 * <LivePhone … when="hover" />
 * // Controlada por la página (hero, capítulos por scroll):
 * <LivePhone … live={isActive} />
 * ```
 *
 * - `when`: `manual` (manda la prop `live`), `visible` o `hover`.
 * - `autoEnter`: toca por la persona "Entrar sin sonido" dentro de la demo, para
 *   que la apertura corra sola. Nunca enciende el sonido.
 * - `interactive`: `false` deja pasar los toques a la página (el teléfono es
 *   decorativo; la demo se abre con un enlace aparte).
 * - Para re-teñir la pieza viva, cambia `src` (`?palette=<id>`, `?font=<id>`, `?intro=<id>`).
 * - `children` se pinta encima de la pantalla (una cortina `contained`, un rótulo).
 * - Con las animaciones apagadas (`minimo`) los modos `visible` y `hover` no
 *   encienden nada: queda el póster.
 */
export interface LivePhonePoster {
  src: string;
  width: number;
  height: number;
  blurDataURL?: string;
  alt: string;
}

export interface LivePhoneProps {
  /** Dirección de la demo (`demoHref(...)`). */
  src: string;
  /** Título accesible del marco. */
  title: string;
  poster?: LivePhonePoster;
  when?: 'manual' | 'visible' | 'hover';
  /** Solo con `when="manual"`. */
  live?: boolean;
  autoEnter?: boolean;
  interactive?: boolean;
  /** El póster es lo primero que se ve de la página: se pide con prioridad. */
  priority?: boolean;
  /** `sizes` del póster. */
  sizes?: string;
  className?: string;
  onLiveChange?: (live: boolean) => void;
  children?: ReactNode;
}

/** Botones de "entrar sin sonido" de las aperturas (biblioteca de movimiento y colecciones anteriores). */
const ENTER_SELECTOR = '[data-intro-enter="silent"], .ctz-intro-btn';
const ENTER_TRIES = 12;
/** Ancho (px) para el que se diseñan las piezas. */
const DESIGN_WIDTH = 390;
const ENTER_EVERY_MS = 350;

export function LivePhone({
  src,
  title,
  poster,
  when = 'manual',
  live = false,
  autoEnter = false,
  interactive = true,
  priority = false,
  sizes = '(min-width: 768px) 320px, 70vw',
  className = '',
  onLiveChange,
  children,
}: LivePhoneProps) {
  const id = useId();
  const level = useSiteMotionLevel();
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [sensed, setSensed] = useState(false);
  const [granted, setGranted] = useState(false);
  const [loaded, setLoaded] = useState<string | null>(null);
  const onLiveChangeRef = useRef(onLiveChange);
  useEffect(() => {
    onLiveChangeRef.current = onLiveChange;
  });

  const wants = when === 'manual' ? live : sensed && level !== 'minimo';

  // Cuándo quiere estar viva: en pantalla, o con el cursor o el foco encima.
  useEffect(() => {
    const element = rootRef.current;
    if (!element || when === 'manual') return;
    const cleanups: (() => void)[] = [];
    const hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (when === 'hover' && hoverable) {
      const on = () => setSensed(true);
      const off = () => setSensed(false);
      element.addEventListener('pointerenter', on);
      element.addEventListener('pointerleave', off);
      element.addEventListener('focusin', on);
      element.addEventListener('focusout', off);
      cleanups.push(() => {
        element.removeEventListener('pointerenter', on);
        element.removeEventListener('pointerleave', off);
        element.removeEventListener('focusin', on);
        element.removeEventListener('focusout', off);
      });
    } else {
      // En táctil, "hover" significa "centrada": casi toda dentro de la pantalla.
      const observer = new IntersectionObserver(
        ([entry]) => setSensed(Boolean(entry?.isIntersecting)),
        { threshold: when === 'hover' ? 0.85 : 0.6 },
      );
      observer.observe(element);
      cleanups.push(() => observer.disconnect());
    }
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [when]);

  // La demo se pinta a 390 px de ancho y se escala al marco.
  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 0;
      if (width > 0) {
        element.style.setProperty('--st-phone-k', Math.min(1, width / DESIGN_WIDTH).toFixed(4));
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Pide su lugar al gestor compartido; si otra pieza se lo quita, vuelve al póster.
  useEffect(() => {
    if (!wants) return;
    const release = liveSlots.acquire(id, setGranted);
    return () => {
      release();
      setGranted(false);
      setLoaded(null);
    };
  }, [wants, id]);

  const isLive = wants && granted;
  const shown = isLive && loaded === src;

  useEffect(() => {
    onLiveChangeRef.current?.(isLive);
  }, [isLive]);

  // Una pieza decorativa no puede quedarse con el foco de la página: si su
  // documento lo toma al cargar (un diálogo de apertura que se enfoca solo),
  // vuelve a donde estaba. Si no, el teclado de quien navega se queda dentro.
  useEffect(() => {
    if (interactive || !isLive) return;
    let last: HTMLElement | null = null;
    const remember = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement && event.target !== frameRef.current) {
        last = event.target;
      }
    };
    if (document.activeElement instanceof HTMLElement && document.activeElement !== document.body) {
      last = document.activeElement;
    }
    const giveBack = () => {
      // El aviso llega antes de que cambie `activeElement`: se revisa enseguida.
      window.setTimeout(() => {
        const frame = frameRef.current;
        if (!frame || document.activeElement !== frame) return;
        if (last?.isConnected) last.focus({ preventScroll: true });
        else frame.blur();
      }, 0);
    };
    document.addEventListener('focusin', remember);
    window.addEventListener('blur', giveBack);
    return () => {
      document.removeEventListener('focusin', remember);
      window.removeEventListener('blur', giveBack);
    };
  }, [interactive, isLive]);

  // La apertura de la invitación espera un toque: se da por la persona, sin sonido.
  useEffect(() => {
    if (!autoEnter || !shown) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      let button: HTMLElement | null | undefined;
      try {
        button = frameRef.current?.contentDocument?.querySelector<HTMLElement>(ENTER_SELECTOR);
      } catch {
        // Marco de otro origen: no se toca.
      }
      if (button) button.click();
      if (button || tries >= ENTER_TRIES) window.clearInterval(timer);
    }, ENTER_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [autoEnter, shown]);

  return (
    <div
      ref={rootRef}
      className={`st-phone ${className}`}
      data-live={shown ? '' : undefined}
      data-inert={interactive ? undefined : ''}
      data-live-phone={isLive ? 'live' : 'poster'}
    >
      <div className="st-phone__screen">
        {poster ? (
          <Image
            src={poster.src}
            width={poster.width}
            height={poster.height}
            alt={poster.alt}
            sizes={sizes}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            placeholder={poster.blurDataURL ? 'blur' : 'empty'}
            blurDataURL={poster.blurDataURL}
            className="st-phone__poster"
          />
        ) : null}
        {isLive ? (
          <iframe
            ref={frameRef}
            key={src}
            src={src}
            title={title}
            className="st-phone__frame"
            tabIndex={interactive ? undefined : -1}
            aria-hidden={interactive ? undefined : true}
            // Decorativa: ni recibe toques ni puede quedarse con el foco de la página.
            inert={!interactive}
            onLoad={() => setLoaded(src)}
          />
        ) : null}
        {children}
      </div>
    </div>
  );
}

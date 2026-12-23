'use client';

import { loadGsap } from '../motion';

import { BEZIERS, cubicBezier, type EaseName } from './easings';

/**
 * El único reloj de la plataforma: `gsap.ticker`.
 *
 * Nadie llama `requestAnimationFrame` directo fuera de este archivo. Un lienzo,
 * una estela o una física piden su cuadro con `onTick`, y así todo (GSAP,
 * ScrollTrigger, Lenis y los lienzos) avanza en el mismo cuadro y se pausa junto.
 * GSAP se carga después del primer pintado y nunca en nivel `minimo`.
 */

export type TickHandler = (timeSeconds: number, deltaMs: number) => void;

interface KitDebug {
  /** Suscripciones activas al reloj. Con movimiento reducido debe ser 0. */
  tickers: number;
  /** `true` si Lenis está encendido. */
  lenis: boolean;
}

declare global {
  interface Window {
    __motionKit?: KitDebug;
  }
}

function debug(): KitDebug {
  if (typeof window === 'undefined') return { tickers: 0, lenis: false };
  window.__motionKit ??= { tickers: 0, lenis: false };
  return window.__motionKit;
}

let easesRegistered = false;

/**
 * `true` si el invitado pidió menos movimiento. Lo deja escrito en `<html>` el
 * guion que corre antes del primer pintado (`prepaint.ts`), así que se sabe
 * incluso al hidratar, cuando React todavía pinta con el nivel del servidor.
 */
function reducedBeforePaint(): boolean {
  return (
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-motion') === 'reduced'
  );
}

/** Una promesa que nunca llega: quien pidió menos movimiento no descarga GSAP. */
const never = new Promise<never>(() => {});

/**
 * GSAP con las curvas de la casa registradas (`mk.expo`, `mk.quint`, `mk.riot`).
 * Con movimiento reducido no llega nunca (ni se descarga): los módulos que lo piden
 * al montarse, antes de saber el nivel real, simplemente no arrancan.
 */
export async function loadKitGsap() {
  if (reducedBeforePaint()) return never;
  const tools = await loadGsap();
  if (!easesRegistered) {
    easesRegistered = true;
    for (const name of Object.keys(BEZIERS) as EaseName[]) {
      tools.gsap.registerEase(`mk.${name}`, cubicBezier(BEZIERS[name]));
    }
  }
  return tools;
}

/**
 * Llama a `handler` en cada cuadro. Devuelve la función que lo detiene.
 * Se puede llamar antes de que GSAP termine de cargar: empieza en cuanto llega.
 */
export function onTick(handler: TickHandler): () => void {
  let stopped = false;
  let remove: (() => void) | undefined;
  debug().tickers += 1;
  if (reducedBeforePaint()) {
    // Sin GSAP: lo poco que sigue necesitando un reloj con movimiento reducido (el
    // fundido de la música, mantener presionado) avanza con el del navegador.
    let frame = 0;
    let last = 0;
    const step = (now: number) => {
      if (stopped) return;
      handler(now / 1000, last ? now - last : 16);
      last = now;
      frame = window.requestAnimationFrame(step);
    };
    frame = window.requestAnimationFrame(step);
    remove = () => window.cancelAnimationFrame(frame);
  }
  void loadKitGsap().then(({ gsap }) => {
    if (stopped) return;
    const listener = (time: number, deltaMs: number) => handler(time, deltaMs);
    gsap.ticker.add(listener);
    remove = () => gsap.ticker.remove(listener);
  });
  return () => {
    if (stopped) return;
    stopped = true;
    debug().tickers -= 1;
    remove?.();
  };
}

/**
 * Como `onTick`, pero solo corre mientras `element` está en pantalla y la
 * pestaña está visible. Es la forma correcta de animar un lienzo.
 */
export function onVisibleTick(element: Element, handler: TickHandler): () => void {
  let stopTick: (() => void) | undefined;
  let onScreen = false;
  const sync = () => {
    const shouldRun = onScreen && document.visibilityState === 'visible';
    if (shouldRun && !stopTick) stopTick = onTick(handler);
    if (!shouldRun && stopTick) {
      stopTick();
      stopTick = undefined;
    }
  };
  const observer = new IntersectionObserver(
    (entries) => {
      onScreen = entries.some((entry) => entry.isIntersecting);
      sync();
    },
    { rootMargin: '10% 0px' },
  );
  observer.observe(element);
  document.addEventListener('visibilitychange', sync);
  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    stopTick?.();
    stopTick = undefined;
  };
}

// ── Lenis (scroll suave), un solo ejemplar sincronizado con el reloj ──────────

type LenisInstance = import('lenis').default;

let lenis: LenisInstance | undefined;
let lenisUsers = 0;
let lenisPromise: Promise<LenisInstance> | undefined;
let stopLenisTick: (() => void) | undefined;

export interface SmoothScrollOptions {
  /** Sincroniza también el arrastre táctil (más "cine", cuesta algo en celulares modestos). */
  syncTouch?: boolean;
}

/**
 * Enciende el scroll suave. Devuelve el ejemplar de Lenis y cómo soltarlo: se
 * apaga solo cuando nadie lo usa. Solo debe pedirse en nivel `cine`.
 */
export async function acquireSmoothScroll(
  options: SmoothScrollOptions = {},
): Promise<{ lenis: LenisInstance; release: () => void }> {
  lenisUsers += 1;
  lenisPromise ??= Promise.all([import('lenis'), loadKitGsap()]).then(
    ([module, { gsap, ScrollTrigger }]) => {
      const instance = new module.default({
        autoRaf: false,
        syncTouch: options.syncTouch ?? false,
        lerp: 0.1,
      });
      instance.on('scroll', ScrollTrigger.update);
      gsap.ticker.lagSmoothing(0);
      stopLenisTick = onTick((time) => instance.raf(time * 1000));
      lenis = instance;
      debug().lenis = true;
      return instance;
    },
  );
  const instance = await lenisPromise;
  let released = false;
  return {
    lenis: instance,
    release: () => {
      if (released) return;
      released = true;
      lenisUsers -= 1;
      if (lenisUsers > 0) return;
      stopLenisTick?.();
      stopLenisTick = undefined;
      lenis?.destroy();
      lenis = undefined;
      lenisPromise = undefined;
      debug().lenis = false;
    },
  };
}

/** El ejemplar de Lenis encendido, si lo hay. */
export const currentLenis = () => lenis;

import type Lenis from 'lenis';

import type { MotionLevel } from '../../_contract/motion-level';
import { loadGsap } from '../motion';

import { afterPaint } from './clock';
import { EASE_FUNCTIONS } from './easings';

/**
 * Scroll suave con Lenis: una sola instancia para toda la página.
 *
 * - `lenis.raf` cuelga de `gsap.ticker` (el único reloj) y cada evento de scroll
 *   avisa a `ScrollTrigger.update`, así nada se desfasa.
 * - Lenis se descarga después del primer pintado y nunca en `minimo`: ahí el
 *   scroll es el del navegador.
 * - Varias piezas o módulos pueden pedirlo a la vez; se destruye cuando el
 *   último lo suelta.
 */

export interface SmoothScrollOptions {
  /**
   * Sincroniza también el scroll táctil (necesario para que las anclas
   * "aterricen" con el dedo). Por defecto `false`: en móvil manda el scroll
   * nativo, que es el más fluido.
   */
  syncTouch?: boolean;
  /** Suavizado del scroll con rueda (0..1). Por defecto 0.1; `suave` usa 0.16. */
  lerp?: number;
}

let instance: Lenis | undefined;
let pending: Promise<Lenis | undefined> | undefined;
let holders = 0;
let teardown: (() => void) | undefined;

/** La instancia viva de Lenis, si hay una. */
export function getSmoothScroll(): Lenis | undefined {
  return instance;
}

function destroy() {
  teardown?.();
  teardown = undefined;
  instance = undefined;
  pending = undefined;
}

async function create(level: MotionLevel, options: SmoothScrollOptions) {
  const [{ gsap, ScrollTrigger }, { default: LenisClass }] = await Promise.all([
    loadGsap(),
    import('lenis'),
  ]);
  if (holders === 0) return undefined;

  const lenis = new LenisClass({
    autoRaf: false,
    lerp: options.lerp ?? (level === 'suave' ? 0.16 : 0.1),
    syncTouch: options.syncTouch ?? false,
  });
  const offScroll = lenis.on('scroll', ScrollTrigger.update);
  // `gsap.ticker` da segundos; Lenis espera milisegundos.
  const raf = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  instance = lenis;
  teardown = () => {
    offScroll();
    gsap.ticker.remove(raf);
    lenis.destroy();
  };
  return lenis;
}

/**
 * Pide el scroll suave. Devuelve la función que lo suelta. En `minimo` (o en el
 * servidor) no hace nada.
 *
 * Las opciones las fija quien lo pide primero: una página tiene un solo scroll.
 */
export function acquireSmoothScroll(
  level: MotionLevel,
  options: SmoothScrollOptions = {},
): () => void {
  if (typeof window === 'undefined' || level === 'minimo') return () => {};

  let released = false;
  let counted = false;
  const cancelWait = afterPaint(() => {
    counted = true;
    holders += 1;
    pending ??= create(level, options).catch(() => undefined);
  });

  return () => {
    if (released) return;
    released = true;
    cancelWait();
    if (!counted) return;
    holders -= 1;
    if (holders > 0) return;
    if (instance) destroy();
    else void pending?.then(() => holders === 0 && destroy());
  };
}

export interface ScrollToOptions {
  /** Segundos. Con 0 (o sin Lenis) el salto es inmediato. */
  duration?: number;
  /** Píxeles que se suman al destino (negativo: deja aire arriba). */
  offset?: number;
  /** Curva de 0 a 1. Por defecto `expo`. */
  easing?: (progress: number) => number;
  onComplete?: () => void;
}

/**
 * Lleva el scroll a una posición o a un elemento. Con Lenis lo hace con la
 * curva `expo`; sin Lenis (nivel `minimo`, o aún no cargó) salta de inmediato.
 */
export function scrollToTarget(target: number | Element, options: ScrollToOptions = {}): void {
  if (typeof window === 'undefined') return;
  const { duration = 1.2, offset = 0, easing = EASE_FUNCTIONS.expo, onComplete } = options;

  if (instance && duration > 0) {
    instance.scrollTo(target as number | HTMLElement, {
      duration,
      offset,
      easing,
      onComplete: onComplete ? () => onComplete() : undefined,
    });
    return;
  }
  const top =
    typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
  window.scrollTo(0, top + offset);
  onComplete?.();
}

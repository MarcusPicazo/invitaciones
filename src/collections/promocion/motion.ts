'use client';

import { useEffect, useMemo, useState, type DependencyList, type RefObject } from 'react';

import { loadKitGsap } from '../_runtime/motion-kit/clock';
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import type { MotionControl } from '../_runtime/motion-kit/MotionLevel';

/**
 * Movimiento propio de Promoción, encima de la biblioteca `motion-kit`.
 *
 * Las entradas al hacer scroll (bloques que suben, títulos que entran con un
 * barrido diagonal) son transiciones CSS que un solo `IntersectionObserver` dispara: se
 * arman desde JavaScript, así que si no carga, la página se lee completa.
 */

const WAKE_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];

/**
 * `true` cuando la pieza ya puede "despertar": al primer gesto del invitado o,
 * si no hace nada, a los pocos segundos. Con `enabled` en `false`, nunca.
 */
function useAwake(enabled: boolean, delayMs: number): boolean {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    if (awake || !enabled) return;
    const wake = () => setAwake(true);
    const timer = window.setTimeout(wake, delayMs);
    const options = { passive: true, capture: true } as const;
    for (const name of WAKE_EVENTS) window.addEventListener(name, wake, options);
    return () => {
      window.clearTimeout(timer);
      for (const name of WAKE_EVENTS) window.removeEventListener(name, wake, options);
    };
  }, [awake, enabled, delayMs]);
  return awake && enabled;
}

/**
 * El nivel que reciben los módulos de la biblioteca y el movimiento propio.
 * Vale `minimo` hasta que la pieza despierta: así nadie descarga GSAP ni monta
 * un lienzo mientras la página carga, y lo decorativo no compite con el primer
 * pintado. El aspecto no cambia: `data-level` de la raíz lleva el nivel real.
 */
export function useKitMotion(motion: MotionControl, delayMs = 10_000): MotionControl {
  const awake = useAwake(motion.level !== 'minimo', delayMs);
  return useMemo(() => (awake ? motion : { ...motion, level: 'minimo' }), [awake, motion]);
}

/** Pide GSAP (el reloj) en cuanto la pieza despierta. Nunca en nivel `minimo`. */
export function usePreloadClock(level: MotionLevel): void {
  useEffect(() => {
    if (level !== 'minimo') void loadKitGsap();
  }, [level]);
}

/**
 * Entradas al hacer scroll. Lo que está por debajo de la ventana se arma
 * (`data-armed`) y, al asomarse, recibe `data-in`: `theme.css` hace el resto.
 * Lo que ya se ve no se esconde nunca.
 */
export function useEntrances(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: DependencyList,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const armed: HTMLElement[] = [];
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.in = '';
          watcher.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    const limit = window.innerHeight * 0.92;
    root.querySelectorAll<HTMLElement>('[data-rise], [data-wipe]').forEach((element) => {
      if (element.getBoundingClientRect().top < limit) return;
      element.dataset.armed = '';
      armed.push(element);
      watcher.observe(element);
    });
    return () => {
      watcher.disconnect();
      for (const element of armed) {
        delete element.dataset.armed;
        delete element.dataset.in;
      }
    };
    // Las dependencias las decide quien llama (idioma, datos).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);
}

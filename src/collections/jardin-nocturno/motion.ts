'use client';

import { useEffect, useState, type DependencyList, type RefObject } from 'react';

import type { MotionLevel } from '../_runtime/motion-kit/levels';

import { boxOutline, leafClip, leafOutline } from './foliage';

/**
 * Movimiento propio de Jardín Nocturno, encima de la biblioteca `motion-kit`.
 *
 * Las escenas fijadas (ramas que se abren, carta escrita con luz, camino,
 * guirnalda) las mueve el CSS con el avance `--p` de `Pinned`. Aquí queda lo
 * que entra una sola vez al llegar a pantalla (bloques que suben con la curva
 * de la luciérnaga) y la máscara de hoja de la historia. Todo se arma desde
 * JavaScript: si no carga, la página se lee completa.
 */

const WAKE_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];

/**
 * `true` cuando ya puede llegar lo que no hace falta para leer (el lienzo de
 * luciérnagas): al primer gesto del invitado (tocar, mover el cursor, hacer
 * scroll, una tecla) o, si no hace nada, a los pocos segundos. Mientras tanto
 * la portada ya está viva con CSS. Con `enabled` en `false` no llega nunca.
 */
export function useAwake(enabled: boolean, delayMs: number): boolean {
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

const LEAF = leafOutline(12);
const LEAF_BOX = boxOutline(LEAF);

/**
 * Entradas de lo que va en flujo normal: `[data-rise]` sube al llegar a
 * pantalla. Un solo observador los arma (`data-jn-armed`) y los suelta
 * (`data-jn-shown`); el movimiento es una transición CSS, sin medir nada ni
 * pedir cuadros. Lo que ya está a la vista al cargar no se esconde. En `minimo`
 * no hace nada.
 */
export function useJardinMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: DependencyList,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-rise]'));
    const seen = new WeakSet<Element>();
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            element.dataset.jnShown = '';
            watcher.unobserve(element);
          } else if (!seen.has(element) && entry.boundingClientRect.top > 0) {
            // Solo se esconde lo que todavía está por debajo de la pantalla.
            element.dataset.jnArmed = '';
          }
          seen.add(element);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    elements.forEach((element) => watcher.observe(element));
    return () => {
      watcher.disconnect();
      for (const element of elements) {
        delete element.dataset.jnArmed;
        delete element.dataset.jnShown;
      }
    };
    // Las dependencias las decide quien llama (idioma, datos).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);
}

/** Máscara de hoja para un avance 0–1 (la usa la historia, atada al scroll). */
export const leafMask = (progress: number, startScale?: number) =>
  leafClip(progress, LEAF, LEAF_BOX, startScale);

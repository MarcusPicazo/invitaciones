'use client';

import { useEffect, useState, type DependencyList, type RefObject } from 'react';

import { loadKitGsap } from '../_runtime/motion-kit/clock';
import { cubicBezier, durationFor, type Bezier } from '../_runtime/motion-kit/easings';
import type { MotionLevel } from '../_runtime/motion-kit/levels';

import { boxOutline, leafClip, leafOutline } from './foliage';

/**
 * Movimiento propio de Jardín Nocturno, encima de la biblioteca `motion-kit`.
 *
 * Las escenas fijadas (ramas que se abren, carta escrita con luz, camino,
 * guirnalda) las mueve el CSS con el avance `--p` de `Pinned`. Aquí queda lo
 * que entra una sola vez al llegar a pantalla: bloques que suben y las láminas
 * que se descubren con la máscara de hoja. Todo se arma desde JavaScript: si no
 * carga, la página se lee completa.
 */

/**
 * Las tres curvas de la colección (las mismas que `--jn-ease-*` en el CSS):
 * - `drift`: el vuelo de la luciérnaga, lento al salir y con planeo largo;
 * - `part`: ramas y hojas, con peso al arrancar;
 * - `glow`: la luz, que se enciende de golpe y se asienta despacio.
 */
export const JN_EASE = {
  drift: [0.3, 0, 0.1, 1],
  part: [0.7, 0, 0.2, 1],
  glow: [0.1, 0.7, 0.1, 1],
} as const satisfies Record<string, Bezier>;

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
 * Entradas de lo que va en flujo normal: `[data-rise]` sube con la curva de la
 * luciérnaga y `[data-leaf]` se descubre con la máscara de hoja. Lo que ya está
 * a la vista al cargar no se esconde. En `minimo` no hace nada.
 */
export function useJardinMotion(
  rootRef: RefObject<HTMLElement | null>,
  level: MotionLevel,
  deps: DependencyList,
): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;

    let cancelled = false;
    let context: { revert: () => void } | undefined;
    let stopWatching = () => {};
    const cine = level === 'cine';

    void loadKitGsap().then(({ gsap }) => {
      if (cancelled) return;
      const drift = cubicBezier(JN_EASE.drift);
      const part = cubicBezier(JN_EASE.part);
      context = gsap.context(() => {
        const seconds = durationFor(level, 1.1);
        const entrances = new Map<Element, () => void>();
        const viewport = window.innerHeight;
        const below = (element: Element) => element.getBoundingClientRect().top > viewport * 0.9;

        gsap.utils.toArray<HTMLElement>('[data-rise]', root).forEach((element) => {
          if (!below(element)) return;
          gsap.set(element, { y: cine ? 34 : 16, autoAlpha: 0 });
          entrances.set(element, () => {
            gsap.to(element, { y: 0, autoAlpha: 1, duration: seconds, ease: drift });
          });
        });
        // Transición propia: la máscara de hoja que descubre cada lámina.
        gsap.utils.toArray<HTMLElement>('[data-leaf]', root).forEach((element, index) => {
          if (!below(element)) return;
          const mask = { progress: 0 };
          const apply = () => {
            element.style.clipPath = leafClip(mask.progress, LEAF, LEAF_BOX);
          };
          apply();
          entrances.set(element, () => {
            gsap.to(mask, {
              progress: 1,
              duration: durationFor(level, 1.5),
              delay: (index % 3) * 0.08,
              ease: part,
              onUpdate: apply,
              onComplete: () => {
                element.style.clipPath = '';
              },
            });
          });
        });

        const late = gsap.context(() => {});
        const watcher = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const enter = entrances.get(entry.target);
              watcher.unobserve(entry.target);
              entrances.delete(entry.target);
              // Dentro del contexto: lo que se cree aquí también se deshace al desmontar.
              if (enter) late.add(enter);
            }
          },
          { rootMargin: '0px 0px -10% 0px' },
        );
        entrances.forEach((_enter, element) => watcher.observe(element));
        stopWatching = () => {
          watcher.disconnect();
          late.revert();
        };
      }, root);
    });

    return () => {
      cancelled = true;
      stopWatching();
      context?.revert();
      root.querySelectorAll<HTMLElement>('[data-leaf]').forEach((element) => {
        element.style.clipPath = '';
      });
    };
    // Las dependencias las decide quien llama (idioma, datos).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);
}

/** Máscara de hoja para un avance 0–1 (la usa la historia, atada al scroll). */
export const leafMask = (progress: number, startScale?: number) =>
  leafClip(progress, LEAF, LEAF_BOX, startScale);

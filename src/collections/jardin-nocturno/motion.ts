'use client';

import { useEffect, useMemo, useState, type DependencyList, type RefObject } from 'react';

import { loadKitGsap } from '../_runtime/motion-kit/clock';
import { durationFor, gsapEase } from '../_runtime/motion-kit/easings';
import type { MotionLevel } from '../_runtime/motion-kit/levels';
import type { MotionControl } from '../_runtime/motion-kit/MotionLevel';

import { boxOutline, leafClip, leafOutline } from './foliage';

/**
 * Movimiento propio de Jardín Nocturno, encima de la biblioteca `motion-kit`:
 *
 * - el follaje en cinco capas que se aparta con el scroll (firma de scroll),
 * - la luz cálida que crece hacia el final de la página,
 * - las fotos y láminas que se descubren con una máscara en forma de hoja,
 * - títulos y bloques que suben al entrar en pantalla.
 *
 * Todo se arma desde JavaScript: si no carga, la página se lee completa.
 */

const WAKE_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];

/**
 * `true` cuando el jardín ya puede "despertar": al primer gesto del invitado
 * (tocar, mover el cursor, hacer scroll, una tecla) o, si no hace nada, a los
 * pocos segundos. Con `enabled` en `false` no despierta nunca.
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
 * El nivel de movimiento que reciben los módulos de la biblioteca y el
 * movimiento propio de la colección. Vale `minimo` hasta que el jardín
 * despierta (primer gesto o unos segundos después de cargar):
 *
 * - al hidratar, la pieza todavía no sabe si el invitado pidió menos movimiento
 *   (se corrige enseguida), y así nadie descarga GSAP ni monta un lienzo que no
 *   va a usar;
 * - lo decorativo (luciérnagas, parallax, entradas) no compite con la carga: la
 *   página se lee completa desde el primer pintado y lo demás llega después.
 *
 * El aspecto no cambia: `data-level` de la raíz lleva el nivel real desde el
 * primer pintado. El interruptor "Animaciones" tampoco: solo se toca `level`.
 */
export function useKitMotion(motion: MotionControl, delayMs = 10_000): MotionControl {
  const awake = useAwake(motion.level !== 'minimo', delayMs);
  return useMemo(() => (awake ? motion : { ...motion, level: 'minimo' }), [awake, motion]);
}

/**
 * Pide GSAP en cuanto el jardín despierta, para que la apertura arranque sin
 * espera al tocar "Entrar". Nunca en nivel `minimo`.
 */
export function usePreloadClock(level: MotionLevel): void {
  useEffect(() => {
    if (level !== 'minimo') void loadKitGsap();
  }, [level]);
}

const LEAF = leafOutline(12);
const LEAF_BOX = boxOutline(LEAF);

/** Hacia dónde se aparta cada mata: hacia su propia esquina. */
const DIRECTIONS: Record<string, readonly [number, number]> = {
  tl: [-1, -1],
  tr: [1, -1],
  bl: [-1, 1],
  br: [1, 1],
};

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

    // La guirnalda se enciende al llegar a ella (no necesita GSAP).
    const lights = Array.from(root.querySelectorAll<HTMLElement>('.jn-lights'));
    const lighter = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.lit = '';
          lighter.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -18% 0px' },
    );
    for (const element of lights) {
      element.dataset.armed = '';
      lighter.observe(element);
    }

    void loadKitGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      context = gsap.context(() => {
        // ── Firma de scroll: el follaje se abre y la luz crece ──
        const clusters = gsap.utils.toArray<HTMLElement>('.jn-cluster', root).map((element) => ({
          element,
          depth: Number(element.dataset.depth ?? 0),
          direction: DIRECTIONS[element.dataset.corner ?? 'tl'] ?? ([-1, -1] as const),
        }));
        const glow = root.querySelector<HTMLElement>('.jn-garden__glow');
        const walk = { progress: 0 };
        const paint = () => {
          const p = walk.progress;
          const reach = Math.min(window.innerWidth, 900);
          for (const { element, depth, direction } of clusters) {
            const travel = p * depth * (cine ? 0.62 : 0.24);
            const x = direction[0] * travel * reach;
            const y = direction[1] * travel * window.innerHeight * 0.7;
            const scale = cine ? 1 + p * depth * 0.5 : 1;
            element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          }
          if (glow) {
            glow.style.opacity = (0.2 + 0.8 * p).toFixed(3);
            glow.style.transform = `scale(${(0.8 + 0.55 * p).toFixed(3)})`;
          }
        };
        gsap.to(walk, {
          progress: 1,
          ease: 'none',
          onUpdate: paint,
          scrollTrigger: { start: 0, end: 'max', scrub: cine ? 0.9 : 0.3 },
        });
        paint();

        // ── Entradas: un solo observador reparte bloques, títulos y máscaras ──
        const seconds = durationFor(level, 1.1);
        const entrances = new Map<Element, () => void>();
        const viewport = window.innerHeight;
        const below = (element: Element) => element.getBoundingClientRect().top > viewport * 0.9;

        gsap.utils.toArray<HTMLElement>('[data-rise]', root).forEach((element) => {
          // Lo que ya está a la vista no se esconde.
          if (!below(element)) return;
          gsap.set(element, { y: cine ? 38 : 18, autoAlpha: 0 });
          entrances.set(element, () => {
            gsap.to(element, { y: 0, autoAlpha: 1, duration: seconds, ease: gsapEase('expo') });
          });
        });
        // Títulos: suben desde debajo de su renglón.
        gsap.utils.toArray<HTMLElement>('[data-lift]', root).forEach((element) => {
          const line = element.parentElement ?? element;
          if (!below(line)) return;
          gsap.set(element, { yPercent: 112 });
          entrances.set(line, () => {
            gsap.to(element, { yPercent: 0, duration: seconds, ease: gsapEase('expo') });
          });
        });
        // Transición propia: la máscara de hoja que descubre cada imagen.
        gsap.utils.toArray<HTMLElement>('[data-leaf]', root).forEach((element, index) => {
          if (!below(element)) return;
          const inner = element.firstElementChild as HTMLElement | null;
          const mask = { progress: 0 };
          const apply = () => {
            element.style.clipPath = leafClip(mask.progress, LEAF, LEAF_BOX);
          };
          apply();
          if (inner && cine) gsap.set(inner, { scale: 1.18 });
          entrances.set(element, () => {
            gsap.to(mask, {
              progress: 1,
              duration: durationFor(level, 1.5),
              delay: (index % 3) * 0.08,
              ease: gsapEase('quint'),
              onUpdate: apply,
              onComplete: () => {
                element.style.clipPath = '';
              },
            });
            if (inner && cine) {
              gsap.to(inner, { scale: 1, duration: 1.9, ease: gsapEase('expo') });
            }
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
      // Las fuentes pueden mover las posiciones al terminar de cargar.
      void document.fonts?.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      lighter.disconnect();
      stopWatching();
      context?.revert();
      // Lo que no es de GSAP se limpia a mano.
      root.querySelectorAll<HTMLElement>('.jn-cluster, .jn-garden__glow').forEach((element) => {
        element.style.transform = '';
        element.style.opacity = '';
      });
      root.querySelectorAll<HTMLElement>('[data-leaf]').forEach((element) => {
        element.style.clipPath = '';
      });
      for (const element of lights) {
        delete element.dataset.armed;
        delete element.dataset.lit;
      }
    };
    // Las dependencias las decide quien llama (idioma, datos).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, level, ...deps]);
}

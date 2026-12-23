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

/**
 * El nivel de movimiento que reciben los módulos de la biblioteca. Durante el
 * primer instante vale `minimo`: al hidratar, la pieza todavía no sabe si el
 * invitado pidió menos movimiento (se corrige enseguida), y así nadie descarga
 * GSAP ni monta un lienzo que no va a usar. El aspecto no cambia: `data-level`
 * de la raíz lleva el nivel real desde el primer pintado.
 */
export function useKitMotion(motion: MotionControl): MotionControl {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setArmed(true), 0);
    return () => window.clearTimeout(timer);
  }, []);
  return useMemo(() => (armed ? motion : { ...motion, level: 'minimo' }), [armed, motion]);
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

        // ── Bloques que suben al entrar ──
        const seconds = durationFor(level, 1.1);
        gsap.utils.toArray<HTMLElement>('[data-rise]', root).forEach((element) => {
          gsap.from(element, {
            y: cine ? 38 : 18,
            autoAlpha: 0,
            duration: seconds,
            ease: gsapEase('expo'),
            scrollTrigger: { trigger: element, start: 'top 90%', once: true },
          });
        });
        // Títulos: suben desde debajo de su renglón.
        gsap.utils.toArray<HTMLElement>('[data-lift]', root).forEach((element) => {
          gsap.from(element, {
            yPercent: 112,
            duration: seconds,
            ease: gsapEase('expo'),
            scrollTrigger: {
              trigger: element.parentElement ?? element,
              start: 'top 90%',
              once: true,
            },
          });
        });

        // ── Transición propia: la máscara de hoja que descubre cada imagen ──
        gsap.utils.toArray<HTMLElement>('[data-leaf]', root).forEach((element, index) => {
          const inner = element.firstElementChild as HTMLElement | null;
          const mask = { progress: 0 };
          const apply = () => {
            element.style.clipPath = leafClip(mask.progress, LEAF, LEAF_BOX);
          };
          apply();
          if (inner && cine) gsap.set(inner, { scale: 1.18 });
          const timeline = gsap.timeline({
            scrollTrigger: { trigger: element, start: 'top 86%', once: true },
            delay: (index % 3) * 0.08,
          });
          timeline.to(mask, {
            progress: 1,
            duration: durationFor(level, 1.5),
            ease: gsapEase('quint'),
            onUpdate: apply,
            onComplete: () => {
              element.style.clipPath = '';
            },
          });
          if (inner && cine) {
            timeline.to(inner, { scale: 1, duration: 1.9, ease: gsapEase('expo') }, 0);
          }
        });
      }, root);
      // Las fuentes pueden mover las posiciones al terminar de cargar.
      void document.fonts?.ready.then(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelled = true;
      lighter.disconnect();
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

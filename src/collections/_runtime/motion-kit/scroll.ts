'use client';

import { onTick } from './clock';

/**
 * Seguimiento del scroll con el reloj único (interno de la biblioteca).
 *
 * `watchScroll(elemento, medir, pintar)` llama a `pintar(avance, deltaMs)` en
 * cada cuadro mientras el elemento está cerca de la pantalla y la pestaña está
 * visible. Fuera de pantalla no pide cuadros. La primera medida la entrega el
 * observador (después del layout), así que montar muchas escenas no obliga al
 * navegador a calcular toda la página una vez por cada una.
 */

export type ScrollMeasure = (rect: DOMRectReadOnly, viewport: number) => number;
export type ScrollFrame = (progress: number, deltaMs: number) => void;

export function watchScroll(element: Element, measure: ScrollMeasure, frame: ScrollFrame) {
  let stopTick: (() => void) | undefined;
  let near = false;

  const sync = () => {
    const run = near && document.visibilityState === 'visible';
    if (run && !stopTick) {
      stopTick = onTick((_time, deltaMs) => {
        frame(measure(element.getBoundingClientRect(), window.innerHeight), Math.min(deltaMs, 100));
      });
    } else if (!run && stopTick) {
      stopTick();
      stopTick = undefined;
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      near = entry.isIntersecting;
      // Medida inmediata y sin suavizar: al entrar, al salir y al cargar.
      frame(measure(entry.boundingClientRect, entry.rootBounds?.height ?? window.innerHeight), 0);
      sync();
    },
    { rootMargin: '15% 0px' },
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

'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef, ViewTransition } from 'react';

/**
 * Transición entre rutas del sitio público: una cortina del color del acento
 * vivo, 450 ms, y nunca una pantalla en blanco (sección 7 del documento).
 *
 * Va una vez en el layout de `(web)`; las páginas no hacen nada: cualquier
 * `<Link>` o `router.push()` la dispara.
 *
 * - **Con View Transitions** (Chromium, Safari y Firefox recientes): React abre
 *   la transición porque la marca de abajo cambia de `key` con la ruta. La
 *   página vieja se queda pintada, la cortina sube y la nueva se descubre. El
 *   dibujo está en `src/styles/sitio.css` (`html[data-ruta='cambiando']`).
 * - **Sin soporte**: una cortina fija (`.st-cortina`) cubre de golpe la página
 *   nueva, ya pintada, y se retira en 450 ms.
 * - **Movimiento reducido o animaciones apagadas**: fundido de 200 ms.
 *
 * Para que un elemento viaje de una página a otra (el teléfono del catálogo a
 * su lugar en la página de colección), envuélvelo en las dos páginas con
 * `<ViewTransition name="telefono-<slug>" share="st-viaje">` de React: la
 * cortina no lo tapa.
 */
const CLEAR_AFTER_MS = 700;

export function RouteTransition() {
  const pathname = usePathname();
  const previous = useRef(pathname);
  const curtainRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    const root = document.documentElement;
    const native = typeof document.startViewTransition === 'function';
    if (native) {
      root.dataset.ruta = 'cambiando';
    } else {
      // Reinicia la animación de la cortina de respaldo.
      const curtain = curtainRef.current;
      if (curtain) {
        curtain.dataset.state = 'idle';
        void curtain.offsetWidth;
        curtain.dataset.state = 'play';
      }
    }
    const timer = window.setTimeout(() => {
      delete root.dataset.ruta;
      if (curtainRef.current) curtainRef.current.dataset.state = 'idle';
    }, CLEAR_AFTER_MS);
    return () => {
      window.clearTimeout(timer);
      delete root.dataset.ruta;
    };
  }, [pathname]);

  return (
    <>
      <ViewTransition key={pathname} enter="st-ruta-marca" exit="st-ruta-marca" default="none">
        <span className="st-ruta-marca" aria-hidden="true" />
      </ViewTransition>
      <div ref={curtainRef} className="st-cortina" data-state="idle" aria-hidden="true" />
    </>
  );
}

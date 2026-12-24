'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { setPillState, type PillAction } from './pill-store';

/**
 * Cómo le dice una página a la píldora de navegación en qué modo está.
 *
 * ```tsx
 * // Página de colección: la píldora ofrece "Personalize" hacia el Estudio con esa colección.
 * <PillMode mode="personalize" href={{ pathname: '/estudio/[collection]', params: { collection: slug } }} />
 *
 * // Portada: mientras el hero esté en pantalla la píldora descansa (marca + menú);
 * // al pasarlo se convierte en "Create yours".
 * <PillHero><section>…</section></PillHero>
 * ```
 *
 * Sin ninguno de los dos, la píldora muestra "Create yours" (catálogo, precios).
 * Los dos son componentes de cliente diminutos y sirven dentro de páginas de servidor.
 */
export function PillMode({ mode, href, label }: PillAction) {
  useEffect(() => {
    setPillState({ action: { mode, href, label } });
    return () => setPillState({ action: null });
    // `href` puede ser un objeto nuevo en cada render: se compara por su contenido.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, label, JSON.stringify(href)]);
  return null;
}

/** Envuelve el hero de una página: mientras se vea, la píldora no muestra su botón. */
export function PillHero({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setPillState({ heroVisible: Boolean(entry?.isIntersecting) }),
      // El hero "pasa" cuando queda menos de un tercio de pantalla de él.
      { rootMargin: '-33% 0px 0px 0px' },
    );
    observer.observe(element);
    setPillState({ heroVisible: true });
    return () => {
      observer.disconnect();
      setPillState({ heroVisible: false });
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

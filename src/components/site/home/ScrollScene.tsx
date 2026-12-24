'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

import { useSiteMotionLevel } from '../SiteMotion';

/**
 * `ScrollScene` · capítulo fijado con una secuencia controlada por el scroll
 * (Apple iPhone/iMac, Ribbit), hecho con DOM + CSS: sin lienzos ni cuadros.
 *
 * ```tsx
 * <ScrollScene length={2} marks={[0.2, 0.5, 0.8]} onProgress={(p) => setTyped(p)}>
 *   …lo que se ve fijado…
 * </ScrollScene>
 * ```
 *
 * - La sección mide `length + 1` pantallas y su interior se queda fijo
 *   (`position: sticky`, solo CSS) mientras pasa.
 * - El avance (0 → 1) llega por `onProgress` y queda en la variable `--p`.
 *   Con `marks`, además escribe `data-step` (cuántas marcas ya pasaron) para
 *   que el CSS haga el resto con transiciones.
 * - Funciona en `cine` y en `suave` (una escucha pasiva de scroll, sin GSAP ni
 *   reloj). Con las animaciones apagadas, con movimiento reducido o sin
 *   JavaScript no se fija nada: `onProgress(null)`, sin `data-step`, y el
 *   contenido se pinta en su estado final.
 */
export interface ScrollSceneProps {
  /** Pantallas de scroll que pasa fijada. */
  length?: number;
  /** Umbrales de avance (0–1) que cuentan como pasos. */
  marks?: readonly number[];
  /** `null` cuando la escena no está fijada (todo en su estado final). */
  onProgress?: (progress: number | null) => void;
  onStep?: (step: number | null) => void;
  id?: string;
  className?: string;
  labelledBy?: string;
  children: ReactNode;
}

export function ScrollScene({
  length = 2,
  marks,
  onProgress,
  onStep,
  id,
  className = '',
  labelledBy,
  children,
}: ScrollSceneProps) {
  const level = useSiteMotionLevel();
  const rootRef = useRef<HTMLElement>(null);
  const onProgressRef = useRef(onProgress);
  const onStepRef = useRef(onStep);
  useEffect(() => {
    onProgressRef.current = onProgress;
    onStepRef.current = onStep;
  });
  const marksKey = marks?.join(',') ?? '';

  useEffect(() => {
    const root = rootRef.current;
    if (!root || level === 'minimo') return;
    const thresholds = marksKey ? marksKey.split(',').map(Number) : [];
    let lastValue = '';
    let lastStep = -1;
    let near = false;

    const update = () => {
      const rect = root.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const progress = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 1;
      const value = progress.toFixed(3);
      if (value !== lastValue) {
        lastValue = value;
        root.style.setProperty('--p', value);
        onProgressRef.current?.(Number(value));
      }
      const step = thresholds.filter((mark) => progress >= mark).length;
      if (step !== lastStep) {
        lastStep = step;
        root.dataset.step = String(step);
        onStepRef.current?.(step);
      }
    };

    const onScroll = () => {
      if (near) update();
    };
    // Solo mide mientras la escena está cerca de la pantalla.
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting);
        update();
      },
      { rootMargin: '25% 0px' },
    );
    // La primera medida la hace el observador (después del layout): medir aquí,
    // al montar, obligaría al navegador a calcular toda la página una vez por escena.
    observer.observe(root);
    root.dataset.armada = '';
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.style.removeProperty('--p');
      delete root.dataset.step;
      delete root.dataset.armada;
      onProgressRef.current?.(null);
      onStepRef.current?.(null);
    };
  }, [level, marksKey]);

  return (
    <section
      ref={rootRef}
      id={id}
      className={`st-escena ${className}`}
      aria-labelledby={labelledBy}
      style={{ '--st-largo': length } as CSSProperties}
    >
      <div className="st-escena__fija">{children}</div>
    </section>
  );
}

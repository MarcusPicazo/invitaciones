'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { useSiteMotionLevel } from '../SiteMotion';

/**
 * `ViewProgress` · escribe en `--p` (0 → 1) cuánto ha cruzado la pantalla su
 * elemento: 0 cuando su borde superior está en `from` (fracción de la pantalla
 * desde arriba) y 1 cuando llega a `to`. El CSS decide qué hacer con eso
 * (la pincelada de tinta a papel, la cortina del cierre).
 *
 * Sin JavaScript, con movimiento reducido o con las animaciones apagadas no
 * escribe nada: el CSS usa `--p: 1` (estado final).
 */
export function ViewProgress({
  from = 1,
  to = 0.2,
  className,
  children,
}: {
  from?: number;
  to?: number;
  className?: string;
  children?: ReactNode;
}) {
  const level = useSiteMotionLevel();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || level === 'minimo') return;
    let near = false;
    let last = '';
    const update = () => {
      const height = window.innerHeight;
      const top = element.getBoundingClientRect().top;
      const progress = Math.min(1, Math.max(0, (height * from - top) / (height * (from - to))));
      const value = progress.toFixed(3);
      if (value === last) return;
      last = value;
      element.style.setProperty('--p', value);
    };
    const onScroll = () => {
      if (near) update();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = Boolean(entry?.isIntersecting);
        update();
      },
      { rootMargin: '30% 0px' },
    );
    // La primera medida la hace el observador, después del layout.
    observer.observe(element);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      element.style.removeProperty('--p');
    };
  }, [level, from, to]);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {children}
    </div>
  );
}

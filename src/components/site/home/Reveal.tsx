'use client';

import { useEffect, useRef, type ElementType, type ReactNode } from 'react';

/**
 * `Reveal` · marca su elemento con `data-visto` la primera vez que entra en
 * pantalla. El CSS hace el resto (titulares que engordan, trazos que se
 * dibujan, listas en cascada). Sin JavaScript nada queda escondido: los
 * estados previos viven bajo `@media (scripting: enabled)`.
 */
export function Reveal({
  as: Tag = 'div',
  className,
  amount = 0.35,
  children,
  ...rest
}: {
  as?: ElementType;
  className?: string;
  /** Parte del elemento que debe verse para darlo por visto. */
  amount?: number;
  children: ReactNode;
  id?: string;
  'aria-labelledby'?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        element.dataset.visto = '';
        observer.disconnect();
      },
      { threshold: amount },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [amount]);

  return (
    <Tag ref={ref} className={className} data-revela="" {...rest}>
      {children}
    </Tag>
  );
}

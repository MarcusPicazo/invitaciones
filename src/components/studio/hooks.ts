'use client';

import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

/** Punto en el que el Estudio pasa de "hoja deslizable" a "panel a la izquierda". */
export const DESKTOP_QUERY = '(min-width: 1024px)';

/** `true` si la pantalla cumple la consulta. En el servidor siempre `false`. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export interface ElementSize {
  width: number;
  height: number;
}

/** Tamaño de un elemento, al día. `null` hasta medirlo por primera vez. */
export function useElementSize(ref: RefObject<HTMLElement | null>): ElementSize | null {
  const [size, setSize] = useState<ElementSize | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize((current) =>
        current && current.width === width && current.height === height
          ? current
          : { width, height },
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

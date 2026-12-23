'use client';

import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

import type { StudioStep } from '@/lib/studio/types';

/**
 * Los diez pasos del panel, con carga diferida: abrir el Estudio descarga solo
 * el paso que se ve. Cada paso es un componente sin propiedades que lee todo
 * de `useStudio()`.
 *
 * Mientras un paso se descarga, React lo "suspende": quien los pinte debe
 * envolverlos en `<Suspense>` (lo hace `StudioShell`), o se suspendería el
 * Estudio entero.
 */
export const stepComponents: Record<StudioStep, ComponentType> = {
  guide: dynamic(() => import('./GuideStep')),
  collection: dynamic(() => import('./CollectionStep')),
  details: dynamic(() => import('./DetailsStep')),
  palette: dynamic(() => import('./PaletteStep')),
  type: dynamic(() => import('./TypeStep')),
  motion: dynamic(() => import('./MotionStep')),
  sections: dynamic(() => import('./SectionsStep')),
  media: dynamic(() => import('./MediaStep')),
  languages: dynamic(() => import('./LanguagesStep')),
  review: dynamic(() => import('./ReviewStep')),
};

/**
 * Descarga por adelantado los pasos que faltan, en un rato libre, para que
 * cambiar de pestaña sea inmediato. Son los mismos archivos que usa
 * `stepComponents`: el navegador no baja nada dos veces.
 */
export function preloadSteps(): void {
  void Promise.allSettled([
    import('./GuideStep'),
    import('./CollectionStep'),
    import('./DetailsStep'),
    import('./PaletteStep'),
    import('./TypeStep'),
    import('./MotionStep'),
    import('./SectionsStep'),
    import('./MediaStep'),
    import('./LanguagesStep'),
    import('./ReviewStep'),
  ]);
}

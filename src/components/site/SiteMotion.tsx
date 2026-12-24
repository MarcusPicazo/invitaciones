'use client';

import { useEffect, useSyncExternalStore, type ReactNode } from 'react';

import {
  MotionLevelProvider,
  MotionToggle,
  useMotionControl,
  useMotionLevel,
} from '@/collections/_runtime/motion-kit/MotionLevel';
import { liveCapacity, liveSlots } from '@/lib/site/live-slots';

import '@/collections/_runtime/motion-kit/kit.css';

/**
 * Nivel de movimiento del sitio público.
 *
 * Reutiliza el de la biblioteca de movimiento (`cine`, `suave`, `minimo`), así
 * que todo módulo de `motion-kit` puesto dentro del sitio se degrada solo:
 *
 * - equipo modesto o ahorro de datos → `suave` (preset automático; Madar, Aether 1);
 * - `prefers-reduced-motion` o el interruptor "Animaciones" apagado → `minimo`.
 *
 * ```tsx
 * const level = useSiteMotionLevel();          // en un componente de cliente
 * <SiteMotionToggle label="Animations" on="On" off="Off" />
 * ```
 *
 * `SiteMotionProvider` pinta la raíz `.sitio` con `data-level`, que es de donde
 * cuelga el CSS (`.sitio[data-level='minimo'] …`). El interruptor comparte su
 * memoria (`localStorage`) con las piezas: apagarlo aquí también calma las
 * demos de los teléfonos.
 */
export function SiteMotionProvider({ children }: { children: ReactNode }) {
  const control = useMotionControl({ requested: 'cine' });
  const wide = useSyncExternalStore(subscribeWide, readWide, () => false);

  useEffect(() => {
    liveSlots.setCapacity(liveCapacity(control.level, wide));
  }, [control.level, wide]);

  return (
    <MotionLevelProvider value={control}>
      <div className="sitio" data-level={control.level}>
        {children}
      </div>
    </MotionLevelProvider>
  );
}

const WIDE_QUERY = '(min-width: 768px)';

function subscribeWide(onChange: () => void) {
  const list = window.matchMedia(WIDE_QUERY);
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
}

const readWide = () => window.matchMedia(WIDE_QUERY).matches;

/** Nivel con el que se mueve el sitio ahora mismo. */
export const useSiteMotionLevel = useMotionLevel;

/**
 * Interruptor visible "Animaciones sí/no" (píldora y pie). Si el sistema ya
 * pide menos movimiento no se muestra: no hay nada que encender.
 */
export function SiteMotionToggle(props: {
  label: string;
  on: string;
  off: string;
  className?: string;
}) {
  return <MotionToggle {...props} />;
}

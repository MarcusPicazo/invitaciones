'use client';

import { useEffect } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { useLevel } from './MotionLevel';
import { acquireSmoothScroll, type SmoothScrollOptions } from './scroll';

/**
 * Enciende el scroll suave (Lenis) mientras la pieza está montada.
 * En `minimo` no carga nada.
 */
export function useSmoothScroll(
  options: SmoothScrollOptions & { level?: MotionLevel; enabled?: boolean } = {},
): void {
  const level = useLevel(options.level);
  const { syncTouch, lerp, enabled = true } = options;
  useEffect(() => {
    if (!enabled) return;
    return acquireSmoothScroll(level, { syncTouch, lerp });
  }, [level, syncTouch, lerp, enabled]);
}

import type { MotionLevel } from '../../_contract/motion-level';

import { clamp } from './easings';
import { isSlowConnection } from './level';

/** Punto de interés de una foto o video: 0..1 desde la esquina superior izquierda. */
export interface FocalPoint {
  x: number;
  y: number;
}

export const FOCAL_CENTER: FocalPoint = { x: 0.5, y: 0.5 };

/**
 * `object-position` que mantiene a la vista el punto focal cuando el medio se
 * recorta. `{ x: 0.5, y: 0.2 }` → `"50% 20%"`.
 */
export function focalToObjectPosition(focal: Partial<FocalPoint> | undefined | null): string {
  const percent = (value: number | undefined) => {
    const safe = typeof value === 'number' && Number.isFinite(value) ? value : 0.5;
    return `${Math.round(clamp(safe) * 1000) / 10}%`;
  };
  return `${percent(focal?.x)} ${percent(focal?.y)}`;
}

export interface PosterOnlyInput {
  level: MotionLevel;
  /** Modo ligero de la pieza (`PieceProps.lite`). */
  lite?: boolean;
  saveData?: boolean;
  effectiveType?: string;
}

/**
 * `true` si de un video solo debe mostrarse el poster: ahorro de datos, red
 * 2G/3G, modo ligero, o nivel `minimo` (un video en bucle también es movimiento).
 */
export function posterOnly({ level, lite, saveData, effectiveType }: PosterOnlyInput): boolean {
  return level === 'minimo' || !!lite || !!saveData || isSlowConnection(effectiveType);
}

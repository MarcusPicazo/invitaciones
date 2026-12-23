import type { MotionLevel } from '../../_contract/motion-level';

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Offset {
  x: number;
  y: number;
}

/**
 * Cuánto se desplaza un botón magnético hacia el puntero.
 *
 * Dentro de la caja (más un margen `reach` en px) el botón sigue al puntero una
 * fracción `strength` de la distancia a su centro; fuera, vuelve a su lugar.
 */
export function magneticOffset(pointer: Offset, box: Box, strength: number, reach = 0): Offset {
  const inside =
    pointer.x >= box.left - reach &&
    pointer.x <= box.left + box.width + reach &&
    pointer.y >= box.top - reach &&
    pointer.y <= box.top + box.height + reach;
  if (!inside) return { x: 0, y: 0 };
  return {
    x: (pointer.x - (box.left + box.width / 2)) * strength,
    y: (pointer.y - (box.top + box.height / 2)) * strength,
  };
}

/** Fuerza del imán en cada nivel: `suave` la mitad, `minimo` nada. */
export function magneticStrength(level: MotionLevel, strength: number): number {
  if (level === 'minimo') return 0;
  return level === 'suave' ? strength * 0.5 : strength;
}

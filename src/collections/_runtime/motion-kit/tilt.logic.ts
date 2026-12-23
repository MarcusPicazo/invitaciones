import type { MotionLevel } from '../../_contract/motion-level';

import { clamp } from './easings';
import type { Box } from './magnetic.logic';

/** Inclinación normalizada: -1..1 en cada eje. `x` es izquierda–derecha. */
export interface TiltVector {
  x: number;
  y: number;
}

export const TILT_REST: TiltVector = { x: 0, y: 0 };

/** Inclinación según dónde está el puntero dentro de la caja (centro = 0, bordes = ±1). */
export function pointerToTilt(pointerX: number, pointerY: number, box: Box): TiltVector {
  if (box.width <= 0 || box.height <= 0) return TILT_REST;
  return {
    x: clamp(((pointerX - box.left) / box.width - 0.5) * 2, -1, 1),
    y: clamp(((pointerY - box.top) / box.height - 0.5) * 2, -1, 1),
  };
}

/**
 * Inclinación según el giroscopio del teléfono.
 *
 * @param beta Giro adelante–atrás en grados (`DeviceOrientationEvent.beta`).
 * @param gamma Giro izquierda–derecha en grados (`gamma`).
 * @param base Postura de reposo: la primera lectura, para que el invitado no
 *   tenga que sostener el teléfono de una forma en particular.
 * @param range Grados de giro que equivalen a la inclinación máxima.
 */
export function orientationToTilt(
  beta: number | null,
  gamma: number | null,
  base: { beta: number; gamma: number },
  range = 25,
): TiltVector {
  if (beta === null || gamma === null) return TILT_REST;
  return {
    x: clamp((gamma - base.gamma) / range, -1, 1),
    y: clamp((beta - base.beta) / range, -1, 1),
  };
}

/** Grados máximos de giro en cada nivel: `suave` la mitad, `minimo` nada. */
export function tiltRange(level: MotionLevel, max: number): number {
  if (level === 'minimo') return 0;
  return level === 'suave' ? max * 0.5 : max;
}

type OrientationPermission = {
  requestPermission?: () => Promise<'granted' | 'denied' | 'default'>;
};

/** `true` en iOS, donde el giroscopio necesita un permiso pedido dentro de un toque. */
export function needsOrientationPermission(): boolean {
  if (typeof DeviceOrientationEvent === 'undefined') return false;
  return (
    typeof (DeviceOrientationEvent as unknown as OrientationPermission).requestPermission ===
    'function'
  );
}

/**
 * Pide el permiso del giroscopio (iOS). Debe llamarse dentro de un gesto: el
 * `onEnter` de `Intro` es el mejor momento. Donde no hace falta permiso
 * devuelve `true` enseguida.
 */
export async function requestOrientationPermission(): Promise<boolean> {
  if (typeof DeviceOrientationEvent === 'undefined') return false;
  const request = (DeviceOrientationEvent as unknown as OrientationPermission).requestPermission;
  if (typeof request !== 'function') return true;
  try {
    return (await request.call(DeviceOrientationEvent)) === 'granted';
  } catch {
    return false;
  }
}

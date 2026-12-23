import { clamp } from './easings';

export interface Vector {
  x: number;
  y: number;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Cuánto se desplaza un elemento magnético hacia el puntero: una fracción
 * (`strength`) de la distancia del puntero a su centro, con tope en `max` px.
 */
export function magneticPull(pointer: Vector, box: Box, strength: number, max: number): Vector {
  const pull = clamp(strength, 0, 1);
  const x = (pointer.x - (box.left + box.width / 2)) * pull;
  const y = (pointer.y - (box.top + box.height / 2)) * pull;
  const length = Math.hypot(x, y);
  if (max <= 0 || length === 0) return { x: 0, y: 0 };
  const scale = length > max ? max / length : 1;
  return { x: x * scale, y: y * scale };
}

export interface Spring {
  position: number;
  velocity: number;
}

/**
 * Un paso de resorte amortiguado (Euler semi-implícito). Con los valores por
 * defecto llega rápido y rebota apenas: se siente elástico sin temblar.
 */
export function springStep(
  spring: Spring,
  target: number,
  deltaMs: number,
  stiffness = 220,
  damping = 20,
): Spring {
  // Pasos de 8 ms como máximo: estable aunque el cuadro llegue tarde.
  let { position, velocity } = spring;
  let remaining = Math.min(Math.max(deltaMs, 0), 64) / 1000;
  while (remaining > 0) {
    const dt = Math.min(remaining, 0.008);
    velocity += (-stiffness * (position - target) - damping * velocity) * dt;
    position += velocity * dt;
    remaining -= dt;
  }
  return { position, velocity };
}

/** `true` cuando el resorte ya no se mueve de forma visible. */
export const springSettled = (spring: Spring, target: number, epsilon = 0.05) =>
  Math.abs(spring.position - target) < epsilon && Math.abs(spring.velocity) < epsilon * 20;

/**
 * Suavizado que no depende de los cuadros por segundo: acerca `current` a
 * `target`. `smoothing` es la fracción que avanza en un cuadro de 60 fps.
 */
export function damp(current: number, target: number, smoothing: number, deltaMs: number): number {
  const rate = clamp(smoothing, 0.001, 1);
  if (rate >= 1) return target;
  const amount = 1 - (1 - rate) ** (Math.max(deltaMs, 0) / (1000 / 60));
  return current + (target - current) * amount;
}

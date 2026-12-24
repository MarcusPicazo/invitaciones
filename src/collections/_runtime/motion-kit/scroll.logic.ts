import { clamp } from './easings';

/**
 * Cuentas del scroll que comparten `Pinned`, `SceneTransition` y `BigWord`.
 * Todo es puro: recibe la caja del elemento y el alto de la ventana.
 */

/**
 * Avance (0–1) de un bloque más alto que la pantalla mientras la recorre:
 * 0 cuando su borde superior llega arriba y 1 cuando su borde inferior llega
 * abajo. Es el tramo en que su interior `sticky` está fijado.
 */
export function stickyProgress(top: number, height: number, viewport: number): number {
  const travel = height - viewport;
  if (travel <= 0) return top <= 0 ? 1 : 0;
  // A menos de un píxel del final cuenta como final: una escena que cierra la
  // página no puede pasarse de largo y el scroll se queda en medios píxeles.
  if (-top >= travel - 1) return 1;
  return clamp(-top / travel);
}

/**
 * Avance (0–1) de un bloque que sale por arriba: 0 mientras su borde inferior
 * está por debajo de `from` (fracción del alto de la ventana) y 1 al llegar a `to`.
 */
export function exitProgress(bottom: number, viewport: number, from = 0.62, to = 0.08): number {
  if (viewport <= 0 || from === to) return 0;
  return clamp((from * viewport - bottom) / ((from - to) * viewport));
}

/**
 * Acerca `value` a `target` con un suavizado exponencial de `seconds` (el
 * tiempo en que recorre ~63 % de lo que falta). Con 0 segundos llega directo.
 * No depende de los cuadros por segundo.
 */
export function smoothToward(
  value: number,
  target: number,
  deltaMs: number,
  seconds: number,
): number {
  if (seconds <= 0 || deltaMs <= 0) return seconds <= 0 ? target : value;
  const next = value + (target - value) * (1 - Math.exp(-deltaMs / (seconds * 1000)));
  return Math.abs(target - next) < 0.0005 ? target : next;
}

/**
 * Avanza `value` hacia `target` (0 o 1) a ritmo constante: tarda `seconds` en
 * recorrer el tramo completo. Es el reloj de una transición con duración fija.
 */
export function stepToward(
  value: number,
  target: number,
  deltaMs: number,
  seconds: number,
): number {
  if (seconds <= 0) return target;
  const step = Math.max(0, deltaMs) / (seconds * 1000);
  return target > value ? Math.min(target, value + step) : Math.max(target, value - step);
}

/**
 * Cuántas marcas (umbrales 0–1) ya pasó el avance. Con un pelo de tolerancia:
 * cuando el scroll aterriza justo en una marca (`snap`) se queda a medio píxel.
 */
export function stepAt(progress: number, marks: readonly number[]): number {
  let step = 0;
  for (const mark of marks) if (progress >= mark - 0.002) step += 1;
  return step;
}

/** Texto de una variable CSS de avance: cuatro decimales, acotado. */
export const progressText = (progress: number) => clamp(progress).toFixed(4);

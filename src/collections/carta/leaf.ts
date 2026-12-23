import type { CurtainMask } from '../_runtime/motion-kit/Curtain';

/**
 * La hoja que gira: la transición de Carta, como geometría pura.
 *
 * Una hoja de papel sube desde abajo y pasa por encima de la espiral del
 * cuaderno. Su canto no es recto: es una curva (la esquina derecha se levanta
 * primero y el resto la sigue), como una hoja que se dobla al pasarla.
 */

/** Cuánto se adelanta la esquina que se levanta, en % del alto. */
const BOW = 30;
const STEPS = 12;

const round = (value: number) => Math.round(value * 100) / 100;

/** Puntos `x% y%` del canto de la hoja, de izquierda a derecha, para un avance de 0 a 1. */
export function leafEdge(progress: number): string[] {
  return Array.from({ length: STEPS + 1 }, (_, index) => {
    const x = index / STEPS;
    const lag = BOW * (1 - x) ** 1.7;
    const y = 100 - progress * (100 + BOW) + lag;
    return `${round(x * 100)}% ${round(y)}%`;
  });
}

/** Al tapar, la hoja queda debajo del canto; al destapar, se va por arriba. */
export const leafMask: CurtainMask = (progress, stage) => {
  const edge = leafEdge(progress);
  return stage === 'cover'
    ? `polygon(${edge.join(', ')}, 100% 100%, 0% 100%)`
    : `polygon(0% 0%, 100% 0%, ${[...edge].reverse().join(', ')})`;
};

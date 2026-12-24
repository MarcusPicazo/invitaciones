import type { CurtainMask } from '../_runtime/motion-kit/Curtain';

/**
 * La pincelada de Velo, como geometría pura.
 *
 * `brushMask` es la máscara de la cortina (`Curtain variant="mask"`): un borde
 * irregular, como el de una brocha ancha, que barre la pantalla de izquierda a
 * derecha. Se usa al saltar con el índice y al enviar la confirmación; el
 * cambio de capítulo con el scroll es `brushPath` (en `motion.ts`).
 */

/** Desvío de cada cerda (-1 a 1). Fijo: la pincelada es siempre la misma. */
const BRISTLES = [0.1, -0.7, 0.5, -0.2, 0.9, -0.5, 0.3, -0.9, 0.6, 0, -0.6, 0.8, -0.3, 0.4, -0.8];
/** Cuánto se adelanta la parte de arriba y cuánto se despeina el borde, en % del ancho. */
const SKEW = 22;
const FRAY = 7;

const round = (value: number) => Math.round(value * 100) / 100;

/** Puntos `x% y%` del borde de la pincelada para un avance de 0 a 1. */
export function brushEdge(progress: number): string[] {
  const last = BRISTLES.length - 1;
  return BRISTLES.map((bristle, index) => {
    const y = index / last;
    const x = progress * (100 + SKEW + 2 * FRAY) - SKEW * y - FRAY + bristle * FRAY;
    return `${round(x)}% ${round(y * 100)}%`;
  });
}

/** Al tapar, la pintura queda a la izquierda del borde; al destapar, a la derecha. */
export const brushMask: CurtainMask = (progress, stage) => {
  const edge = brushEdge(progress).join(', ');
  return stage === 'cover'
    ? `polygon(0% 0%, ${edge}, 0% 100%)`
    : `polygon(${edge}, 100% 100%, 100% 0%)`;
};

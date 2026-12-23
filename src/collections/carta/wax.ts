/**
 * El lacre de Carta, como geometría pura (lienzo de 120 × 120).
 *
 * Las tres siluetas son curvas cerradas con el mismo número de tramos, para que
 * MorphSVG pase de una a otra sin saltos: la gota que cae (`WAX_DROP`), el
 * charco que se derrama (`WAX_PUDDLE`) y el sello ya asentado (`WAX_SEAL`).
 */

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Curva cerrada y suave que pasa por un punto cada `360 / n` grados, a la
 * distancia del centro que diga `radii` (empieza arriba y gira como el reloj).
 */
export function blobPath(radii: readonly number[], cx = 60, cy = 60): string {
  const count = radii.length;
  if (count < 3) return '';
  const points = radii.map((radius, index) => {
    const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as const;
  });
  const at = (index: number) => points[(index + count) % count] as readonly [number, number];
  let path = `M${round(at(0)[0])} ${round(at(0)[1])}`;
  for (let index = 0; index < count; index += 1) {
    const [before, from, to, after] = [at(index - 1), at(index), at(index + 1), at(index + 2)];
    // Catmull-Rom → Bézier cúbica: la curva pasa por cada punto sin picos.
    const c1 = [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6] as const;
    const c2 = [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6] as const;
    path += `C${round(c1[0])} ${round(c1[1])} ${round(c2[0])} ${round(c2[1])} ${round(to[0])} ${round(to[1])}`;
  }
  return `${path}Z`;
}

/** El sello asentado: casi redondo, con el borde irregular de la cera. */
const SEAL_RADII = [50, 53, 49, 52, 54.5, 50, 48, 52, 51, 54, 49, 51.5, 53.5, 48.5];
/** El charco recién derramado: más ancho y más desigual. */
const PUDDLE_RADII = [47, 56, 50, 58, 52, 57, 46, 55, 58, 49, 56, 51, 58, 48];
/** La gota: pequeña, con la punta hacia arriba. */
const DROP_RADII = [30, 15, 11, 12, 14, 16, 17, 17.5, 17, 16, 14, 12, 11, 15];

export const WAX_SEAL = blobPath(SEAL_RADII);
export const WAX_PUDDLE = blobPath(PUDDLE_RADII);
export const WAX_DROP = blobPath(DROP_RADII, 60, 52);

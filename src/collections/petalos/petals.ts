import {
  petalPoints,
  polygonInradius,
  type CurtainMask,
  type Point,
  type Size,
} from '../_runtime/motion-kit/curtain.logic';
import { clamp } from '../_runtime/motion-kit/easings';
import { createRandom } from '../_runtime/motion-kit/particles.logic';

/**
 * Geometría pura de Pétalos, sin DOM:
 *
 * - `gustMask`: la transición de la colección, una ráfaga de pétalos
 *   (`Curtain variant="mask"`).
 * - `showerPetals`: la lluvia de pétalos al confirmar asistencia.
 * - `trailCards`: tarjetas florales para la estela de la historia cuando el
 *   anfitrión todavía no subió fotos.
 */

const PETAL = petalPoints(10);
const PETAL_INRADIUS = polygonInradius(PETAL);

interface GustPetal {
  /** Dónde queda el pétalo, en fracciones de la pantalla. */
  x: number;
  y: number;
  /** Giro final, en radianes. */
  turn: number;
  /** Tamaño final, en diagonales de pantalla. El último (el que tapa todo) lo ignora. */
  size: number;
  /** Retraso (0–1) dentro de la ráfaga. */
  delay: number;
}

/** Los pétalos de la ráfaga, de izquierda a derecha. El último lo tapa todo. */
export const GUST: readonly GustPetal[] = [
  { x: 0.1, y: 0.8, turn: 0.9, size: 0.26, delay: 0 },
  { x: 0.26, y: 0.2, turn: -0.5, size: 0.3, delay: 0.07 },
  { x: 0.44, y: 0.64, turn: 1.3, size: 0.34, delay: 0.14 },
  { x: 0.62, y: 0.18, turn: 0.3, size: 0.28, delay: 0.21 },
  { x: 0.78, y: 0.72, turn: -1.1, size: 0.32, delay: 0.28 },
  { x: 0.92, y: 0.36, turn: 0.7, size: 0.26, delay: 0.35 },
  { x: 0.5, y: 0.5, turn: 0.5, size: 0, delay: 0.42 },
];

/** Parte del avance que dura el vuelo de cada pétalo (el resto es el escalonado). */
const FLIGHT = 0.58;
/** Cuánto viaja con el viento cada pétalo, en anchos de pantalla. */
const WIND = 0.3;

const px = (value: number) => `${Math.round(value * 10) / 10}px`;

/** Los puntos de un pétalo ya colocado: centro, tamaño (media altura) y giro. */
export function placedPetal(cx: number, cy: number, half: number, turn: number): Point[] {
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  return PETAL.map(([x, y]): Point => [
    cx + (x * cos - y * sin) * half,
    cy + (x * sin + y * cos) * half,
  ]);
}

/** Media altura con la que un pétalo centrado en `(cx, cy)` tapa toda la superficie. */
export function coveringHalf(size: Size, cx: number, cy: number): number {
  const far = Math.max(
    Math.hypot(cx, cy),
    Math.hypot(size.width - cx, cy),
    Math.hypot(cx, size.height - cy),
    Math.hypot(size.width - cx, size.height - cy),
  );
  return (far / PETAL_INRADIUS) * 1.04;
}

/**
 * La ráfaga como `clip-path`: varios pétalos en un solo polígono (se unen por
 * un punto común; con la regla de relleno normal, lo que se encima sigue
 * tapado). Al tapar llegan con el viento y crecen, y el último cubre toda la
 * pantalla; al destapar se encogen y se van volando hacia el otro lado.
 */
export const gustMask: CurtainMask = (progress, stage, size) => {
  const diagonal = Math.hypot(size.width, size.height);
  const anchor = `${px(size.width / 2)} ${px(size.height / 2)}`;
  const parts: string[] = [];
  GUST.forEach((petal, index) => {
    const last = index === GUST.length - 1;
    // Al destapar, el pétalo grande se va primero y deja ver a los demás, que lo siguen.
    const delay = stage === 'cover' ? petal.delay : last ? 0 : 0.14 + petal.delay * 0.8;
    const local = clamp((clamp(progress) - delay) / FLIGHT);
    // Tapando: 0 → 1 (crece). Destapando: 1 → 0 (se encoge). La cortina ya suaviza el avance.
    const grown = stage === 'cover' ? local ** 1.4 : 1 - local ** (last ? 0.6 : 1.4);
    if (grown <= 0.001) return;
    const away = stage === 'cover' ? grown - 1 : 1 - grown;
    const cx = (petal.x + away * WIND) * size.width;
    const cy = (petal.y - Math.abs(away) * 0.08) * size.height;
    const full = last ? coveringHalf(size, cx, cy) : petal.size * diagonal;
    const points = placedPetal(cx, cy, full * grown, petal.turn + away * 1.4);
    const first = points[0];
    if (!first) return;
    parts.push(
      anchor,
      ...points.map(([x, y]) => `${px(x)} ${px(y)}`),
      `${px(first[0])} ${px(first[1])}`,
    );
  });
  // Sin pétalos a la vista, un punto: la cortina no tapa nada.
  return `polygon(${parts.length > 0 ? [...parts, anchor].join(', ') : `${anchor}, ${anchor}, ${anchor}`})`;
};

export interface ShowerPetal {
  /** Posición horizontal de salida (0–100, en % del ancho). */
  left: number;
  /** Segundos de espera y de caída. */
  delay: number;
  duration: number;
  /** Tamaño en píxeles. */
  size: number;
  /** Deriva horizontal en vw y giro total en grados. */
  drift: number;
  spin: number;
  /** Cuál de los tres tonos de pétalo lleva. */
  tone: 0 | 1 | 2;
}

/** La lluvia de pétalos: siempre la misma para una semilla (sirve en pruebas y en el servidor). */
export function showerPetals(count: number, seed = 17): ShowerPetal[] {
  const random = createRandom(seed);
  const total = Math.max(0, Math.floor(count));
  return Array.from({ length: total }, (_, index) => ({
    // Repartidos a lo ancho por franjas, con un poco de desorden dentro de cada una.
    left: Math.round(((index + random()) / total) * 1000) / 10,
    delay: Math.round(random() * 1600) / 1000,
    duration: Math.round((2.6 + random() * 2.2) * 100) / 100,
    size: Math.round(12 + random() * 16),
    drift: Math.round((random() * 2 - 1) * 18),
    spin: Math.round((random() * 2 - 1) * 540),
    tone: (index % 3) as 0 | 1 | 2,
  }));
}

export interface CardColors {
  base: string;
  petal: string;
  petal2: string;
  heart: string;
}

const svgUri = (svg: string) =>
  `data:image/svg+xml,${svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E')}`;

/** Solo colores que no rompen el SVG: hexadecimales y `rgb()`/`color()` de `getComputedStyle`. */
const safeColor = (value: string, fallback: string) =>
  /^[#\w(),.%\s/-]+$/.test(value.trim()) ? value.trim() : fallback;

/**
 * Tarjetas florales (SVG como `data:`) para la estela de la historia cuando no
 * hay fotos: una flor distinta por tarjeta, con los colores de la paleta.
 */
export function trailCards(colors: CardColors, count = 4): string[] {
  const base = safeColor(colors.base, '#fbf3ee');
  const tones = [
    safeColor(colors.petal, '#e8b4a6'),
    safeColor(colors.petal2, '#f4e1da'),
    safeColor(colors.heart, '#c96a4f'),
  ];
  return Array.from({ length: Math.max(0, count) }, (_, card) => {
    const petals = 5 + (card % 3);
    const fill = card % 2 === 0 ? tones[0] : tones[2];
    const back = tones[1];
    const ring = Array.from({ length: petals }, (_unused, index) => {
      const angle = (360 / petals) * index + card * 14;
      return `<path transform="rotate(${angle})" d="M0 0C-22-20-16-52 0-62 16-52 22-20 0 0z"/>`;
    }).join('');
    return svgUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250">` +
        `<rect width="200" height="250" fill="${base}"/>` +
        `<circle cx="${60 + card * 26}" cy="${70 + card * 30}" r="120" fill="${back}"/>` +
        `<g transform="translate(100 128)" fill="${fill}">${ring}</g>` +
        `<circle cx="100" cy="128" r="13" fill="${card % 2 === 0 ? tones[2] : tones[1]}"/>` +
        `</svg>`,
    );
  });
}

import { clamp, ease, progressIn } from './easings';

/**
 * Geometría de las cortinas. Todo es puro: recibe el avance (0–1) de una etapa
 * (`cover` tapa, `uncover` destapa) y devuelve el `clip-path` o la escala que
 * toca. Así la misma cuenta sirve para el navegador y para las pruebas.
 */
export type CurtainVariant = 'bands' | 'iris' | 'diagonal' | 'mask';
export type CurtainStage = 'cover' | 'uncover';

export interface Size {
  width: number;
  height: number;
}

/** Punto `[x, y]`. */
export type Point = readonly [number, number];

/**
 * Máscara de la variante `mask`:
 * - `shape`: polígono cerrado alrededor del origen `(0, 0)` (pétalo, arco) que
 *   crece desde el punto de origen hasta tapar todo y luego se abre como hueco.
 * - `edge`: borde con perfil (ola) que sube de abajo arriba. `profile` son los
 *   retrasos (0–1) del borde a lo ancho y `depth` su altura como fracción del alto.
 * - una función: libertad total; devuelve el `clip-path` para cada avance.
 */
export type CurtainMask =
  | { kind: 'shape'; points: readonly Point[] }
  | { kind: 'edge'; profile: readonly number[]; depth?: number }
  | ((progress: number, stage: CurtainStage, size: Size) => string);

const round = (value: number) => Math.round(value * 100) / 100;

/** Distancia del origen (en px) a la esquina más lejana: radio que lo tapa todo. */
export function coverRadius(size: Size, origin: Point): number {
  const x = origin[0] * size.width;
  const y = origin[1] * size.height;
  const dx = Math.max(x, size.width - x);
  const dy = Math.max(y, size.height - y);
  return Math.hypot(dx, dy);
}

/**
 * Iris: al tapar, un círculo que crece desde el origen; al destapar, un hueco
 * circular que se abre en el mismo punto (trazo par-impar).
 */
export function irisClip(
  progress: number,
  stage: CurtainStage,
  size: Size,
  origin: Point = [0.5, 0.5],
): string {
  const p = clamp(progress);
  const x = round(origin[0] * size.width);
  const y = round(origin[1] * size.height);
  // Un pelo más del radio exacto para que no quede un píxel sin tapar.
  const r = round(coverRadius(size, origin) * p * 1.02);
  if (stage === 'cover') return `circle(${r}px at ${x}px ${y}px)`;
  const w = round(size.width);
  const h = round(size.height);
  const hole = `M${round(x - r)} ${y}a${r} ${r} 0 1 0 ${round(r * 2)} 0a${r} ${r} 0 1 0 ${round(-r * 2)} 0Z`;
  return `path(evenodd, "M0 0H${w}V${h}H0Z${hole}")`;
}

/**
 * Diagonal: un borde inclinado barre de izquierda a derecha. `skew` es cuánto
 * se adelanta la parte de arriba, en % del ancho.
 */
export function diagonalClip(progress: number, stage: CurtainStage, skew = 28): string {
  const lead = round(clamp(progress) * (100 + skew));
  const trail = round(lead - skew);
  return stage === 'cover'
    ? `polygon(0% 0%, ${lead}% 0%, ${trail}% 100%, 0% 100%)`
    : `polygon(${lead}% 0%, 200% 0%, 200% 100%, ${trail}% 100%)`;
}

/** Radio del mayor círculo centrado en el origen que cabe dentro del polígono. */
export function polygonInradius(points: readonly Point[]): number {
  let min = Number.POSITIVE_INFINITY;
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    const b = points[(index + 1) % points.length];
    if (!a || !b) continue;
    const abx = b[0] - a[0];
    const aby = b[1] - a[1];
    const lengthSq = abx * abx + aby * aby;
    // Punto del segmento más cercano al origen.
    const t = lengthSq === 0 ? 0 : clamp(-(a[0] * abx + a[1] * aby) / lengthSq);
    min = Math.min(min, Math.hypot(a[0] + abx * t, a[1] + aby * t));
  }
  return Number.isFinite(min) ? min : 0;
}

/**
 * Máscara con forma: el polígono crece desde el origen hasta contener toda la
 * superficie; al destapar es un hueco con la misma forma.
 */
export function shapeClip(
  progress: number,
  stage: CurtainStage,
  size: Size,
  points: readonly Point[],
  origin: Point = [0.5, 0.5],
): string {
  const inradius = polygonInradius(points);
  if (points.length < 3 || inradius <= 0) return irisClip(progress, stage, size, origin);
  const scale = (coverRadius(size, origin) / inradius) * clamp(progress) * 1.02;
  const ox = origin[0] * size.width;
  const oy = origin[1] * size.height;
  const scaled = points.map(([x, y]) => `${round(ox + x * scale)}px ${round(oy + y * scale)}px`);
  if (stage === 'cover') return `polygon(${scaled.join(', ')})`;
  const w = round(size.width);
  const h = round(size.height);
  // Rectángulo exterior + forma interior en un solo trazo: par-impar deja el hueco.
  const outer = [`0px 0px`, `${w}px 0px`, `${w}px ${h}px`, `0px ${h}px`, `0px 0px`];
  return `polygon(evenodd, ${[...outer, ...scaled, scaled[0], '0px 0px'].join(', ')})`;
}

/**
 * Máscara de borde (ola): el borde sube de abajo arriba. Al tapar, la cortina
 * es lo que queda debajo del borde; al destapar, lo que queda encima.
 */
export function edgeClip(
  progress: number,
  stage: CurtainStage,
  profile: readonly number[],
  depth = 0.18,
): string {
  const samples = profile.length >= 2 ? profile : [0, 0];
  const amplitude = Math.max(0, depth) * 100;
  const base = 100 - clamp(progress) * (100 + amplitude);
  const edge = samples.map((delay, index) => {
    const x = round((index / (samples.length - 1)) * 100);
    return `${x}% ${round(base + clamp(delay) * amplitude)}%`;
  });
  const far = stage === 'cover' ? round(101 + amplitude) : round(-1 - amplitude);
  return `polygon(${[...edge, `100% ${far}%`, `0% ${far}%`].join(', ')})`;
}

/** `clip-path` de la variante `mask` según el tipo de máscara que dio la colección. */
export function maskClip(
  mask: CurtainMask | undefined,
  progress: number,
  stage: CurtainStage,
  size: Size,
  origin: Point = [0.5, 0.5],
): string {
  if (!mask) return irisClip(progress, stage, size, origin);
  if (typeof mask === 'function') return mask(clamp(progress), stage, size);
  if (mask.kind === 'edge') return edgeClip(progress, stage, mask.profile, mask.depth);
  return shapeClip(progress, stage, size, mask.points, origin);
}

/** Cuánto del avance total ocupa el recorrido de cada banda (el resto es el escalonado). */
const BAND_WINDOW = 0.58;

/**
 * Escala (0–1) de una banda. Las bandas salen escalonadas de izquierda a
 * derecha: al tapar crecen, al destapar se recogen en el mismo orden.
 */
export function bandScale(
  progress: number,
  stage: CurtainStage,
  index: number,
  count: number,
): number {
  const delay = count <= 1 ? 0 : (index / (count - 1)) * (1 - BAND_WINDOW);
  const local = ease.riot(progressIn(clamp(progress), delay, delay + BAND_WINDOW));
  return stage === 'cover' ? local : 1 - local;
}

/** Opacidad del contenido de la cortina (monograma): aparece al final de tapar y se va al destapar. */
export function contentOpacity(progress: number, stage: CurtainStage): number {
  return stage === 'cover' ? progressIn(progress, 0.55, 1) : 1 - progressIn(progress, 0, 0.3);
}

/** Entre 2 y 12 bandas. */
export const bandCount = (wanted: number | undefined) =>
  Math.round(clamp(Number.isFinite(wanted) ? (wanted as number) : 5, 2, 12));

// ── Formas de muestra (las colecciones pueden traer las suyas) ───────────────

/** Perfil de ola para `edge`: `waves` crestas a lo ancho. */
export function waveProfile(samples = 28, waves = 1.5, phase = 0): number[] {
  const count = Math.max(2, Math.round(samples));
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    return 0.5 + 0.5 * Math.sin((t * waves + phase) * Math.PI * 2);
  });
}

/** Pétalo: hoja con las dos puntas afiladas. */
export function petalPoints(samples = 32): Point[] {
  const count = Math.max(4, Math.round(samples));
  const side = (sign: 1 | -1) =>
    Array.from({ length: count + 1 }, (_, index): Point => {
      const t = sign === 1 ? index / count : 1 - index / count;
      const half = 0.58 * Math.sin(Math.PI * t) ** 0.85;
      return [sign * half, -1 + 2 * t];
    });
  // Baja por la derecha y sube por la izquierda; las puntas se comparten.
  return [...side(1), ...side(-1).slice(1, -1)];
}

/** Arco: puerta con medio punto arriba. */
export function archPoints(samples = 28): Point[] {
  const count = Math.max(4, Math.round(samples));
  const radius = 0.62;
  const spring = -0.25;
  const top = Array.from({ length: count + 1 }, (_, index): Point => {
    const angle = Math.PI - (index / count) * Math.PI;
    return [radius * Math.cos(angle), spring - radius * Math.sin(angle)];
  });
  return [[-radius, 1], ...top, [radius, 1]];
}

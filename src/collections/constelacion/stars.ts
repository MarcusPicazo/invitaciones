import { createRandom } from '../_runtime/motion-kit/particles.logic';

/**
 * Geometría del cielo de Constelación. Todo es puro (sin DOM): lo usan el
 * lienzo, la apertura, la transición, el cielo de invitados y las pruebas.
 */

export type Point = readonly [number, number];

/** Número estable a partir de un texto (FNV-1a): mismo cielo en cada visita. */
export function hashText(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

// ── Campo de estrellas ──────────────────────────────────────────────────────

export interface Star {
  /** Posición dentro de la loseta del cielo (0–1). */
  u: number;
  v: number;
  /** Profundidad: 0 es lo más lejano (casi no se mueve), 1 lo más cercano. */
  depth: number;
  /** Radio en píxeles CSS. */
  size: number;
  /** Fase y ritmo del parpadeo. */
  phase: number;
  speed: number;
  /** Color: 0 papel, 1 acento, 2 frío. */
  tint: 0 | 1 | 2;
}

/**
 * Estrellas repartidas en la loseta. La mayoría son pequeñas y lejanas; unas
 * pocas, grandes y cercanas (las que llevan destello). Salen ordenadas por
 * color para pintar cada grupo de un tirón.
 */
export function makeStars(count: number, seed = 5): Star[] {
  const random = createRandom(seed);
  const stars = Array.from({ length: Math.max(0, Math.floor(count)) }, (): Star => {
    const depth = random() ** 1.8;
    const tintRoll = random();
    return {
      u: random(),
      v: random(),
      depth,
      size: 0.55 + depth * 1.25 + (random() > 0.94 ? 0.9 : 0),
      phase: random() * Math.PI * 2,
      speed: 0.5 + random() * 1.6,
      tint: tintRoll > 0.82 ? 1 : tintRoll > 0.68 ? 2 : 0,
    };
  });
  return stars.sort((a, b) => a.tint - b.tint);
}

export interface Camera {
  /** Giro del cielo, en radianes. */
  angle: number;
  /** Desplazamiento de la cámara en píxeles (inclinación y descenso). */
  panX: number;
  panY: number;
}

export interface Viewport {
  width: number;
  height: number;
}

/** Lado de la loseta: al girar sobre el centro siempre tapa toda la pantalla. */
export const tileSide = (view: Viewport) => Math.ceil(Math.hypot(view.width, view.height) * 1.04);

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/**
 * Dónde cae una estrella en pantalla. La loseta se repite al desplazarse (la
 * cámara puede bajar sin fin) y gira alrededor del centro de la pantalla. Las
 * estrellas cercanas se desplazan más que las lejanas: de ahí la profundidad.
 */
export function projectStar(star: Star, camera: Camera, view: Viewport, side: number): Point {
  const parallax = 0.18 + star.depth * 0.82;
  const x = wrap(star.u * side + camera.panX * parallax, side) - side / 2;
  const y = wrap(star.v * side + camera.panY * parallax, side) - side / 2;
  const cos = Math.cos(camera.angle);
  const sin = Math.sin(camera.angle);
  return [view.width / 2 + x * cos - y * sin, view.height / 2 + x * sin + y * cos];
}

/** Brillo (0–1) de una estrella en el segundo `time`. `amount` es cuánto parpadea. */
export function twinkle(star: Star, time: number, amount: number): number {
  const base = 0.42 + star.depth * 0.5;
  return Math.min(1, base * (1 - amount * (0.5 + 0.5 * Math.sin(star.phase + time * star.speed))));
}

/** Cuánto ha "bajado la cámara" (0–1): empieza pasada la mitad del recorrido. */
export function descent(scrollY: number, maxScroll: number): number {
  if (maxScroll <= 0) return 0;
  const t = Math.min(1, Math.max(0, (scrollY / maxScroll - 0.55) / 0.45));
  return t * t * (3 - 2 * t);
}

// ── Transición: iris con forma de estrella ──────────────────────────────────

/**
 * Estrella de `tips` puntas alrededor del origen, para la cortina. Las puntas
 * llegan a 1 y los valles a `inner`; con ocho puntas alterna largas y cortas,
 * como un destello.
 */
export function starOutline(tips = 8, inner = 0.34): Point[] {
  const count = Math.max(3, Math.round(tips));
  return Array.from({ length: count * 2 }, (_, index): Point => {
    const angle = (index / (count * 2)) * Math.PI * 2 - Math.PI / 2;
    const isTip = index % 2 === 0;
    const long = count % 2 === 0 && (index / 2) % 2 === 1 ? 0.62 : 1;
    const radius = isTip ? long : inner;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
  });
}

// ── Apertura: los nombres como constelación ─────────────────────────────────

/**
 * Parte un renglón largo en varios, por palabras, para que los nombres muy
 * largos se dibujen en polvo con letras de buen tamaño.
 */
export function wrapLine(line: string, maxLength = 16): string[] {
  const rows: string[] = [];
  for (const word of line.split(/\s+/).filter(Boolean)) {
    const last = rows[rows.length - 1];
    if (last !== undefined && last.length + 1 + word.length <= maxLength) {
      rows[rows.length - 1] = `${last} ${word}`;
    } else {
      rows.push(word);
    }
  }
  return rows;
}

/**
 * De la nube de puntos que forma los nombres (pares `x, y` de 0 a 1) saca las
 * estrellas principales de la constelación: una cadena en zigzag de izquierda a
 * derecha por cada renglón, que sube y baja siguiendo las letras.
 *
 * Devuelve los trazos (cada uno, una lista de puntos unidos en orden).
 */
export function constellationFrom(
  points: ArrayLike<number>,
  rows: number,
  perRow: number,
): Point[][] {
  const total = Math.floor(points.length / 2);
  const lines = Math.max(1, Math.round(rows));
  const columns = Math.max(2, Math.round(perRow));
  if (total < columns) return [];
  const strokes: Point[][] = [];
  for (let row = 0; row < lines; row += 1) {
    const top = row / lines;
    const bottom = (row + 1) / lines;
    // Extremos del renglón, para repartir las columnas solo donde hay letras.
    let minX = 1;
    let maxX = 0;
    for (let index = 0; index < total; index += 1) {
      const y = points[index * 2 + 1] as number;
      if (y < top || y >= bottom) continue;
      const x = points[index * 2] as number;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
    if (maxX <= minX) continue;
    const span = maxX - minX;
    const picks: (Point | undefined)[] = Array.from({ length: columns }, () => undefined);
    for (let index = 0; index < total; index += 1) {
      const x = points[index * 2] as number;
      const y = points[index * 2 + 1] as number;
      if (y < top || y >= bottom) continue;
      const column = Math.min(columns - 1, Math.floor(((x - minX) / span) * columns));
      const current = picks[column];
      // Columnas pares buscan el punto más alto; las impares, el más bajo.
      const wantsTop = (column + row) % 2 === 0;
      if (!current || (wantsTop ? y < current[1] : y > current[1])) picks[column] = [x, y];
    }
    const stroke = picks.filter((pick): pick is Point => pick !== undefined);
    if (stroke.length >= 2) strokes.push(stroke);
  }
  return strokes;
}

/** Largo de un trazo. */
export function strokeLength(stroke: readonly Point[]): number {
  let length = 0;
  for (let index = 1; index < stroke.length; index += 1) {
    const a = stroke[index - 1] as Point;
    const b = stroke[index] as Point;
    length += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return length;
}

/**
 * El tramo de un trazo que ya está dibujado con el avance `progress` (0–1): los
 * puntos completos y, al final, el punto intermedio del segmento en curso. Así
 * la constelación se une línea a línea.
 */
export function strokeUpTo(stroke: readonly Point[], progress: number): Point[] {
  const first = stroke[0];
  if (!first || progress <= 0) return [];
  if (progress >= 1) return [...stroke];
  let left = strokeLength(stroke) * progress;
  const drawn: Point[] = [first];
  for (let index = 1; index < stroke.length; index += 1) {
    const a = stroke[index - 1] as Point;
    const b = stroke[index] as Point;
    const segment = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (segment <= left) {
      drawn.push(b);
      left -= segment;
      continue;
    }
    const t = segment === 0 ? 0 : left / segment;
    drawn.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    break;
  }
  return drawn;
}

/**
 * Un paso de la nube de puntos de la apertura: cada punto es atraído por su
 * lugar en los nombres con fuerza `pull` (0 = flota libre, 1 = llega) y frena
 * con `drag`. Devuelve la rapidez media, que el lienzo usa para el brillo.
 */
export function stepDust(
  position: Float32Array,
  velocity: Float32Array,
  target: Float32Array,
  pull: number,
  drag: number,
  dt: number,
): number {
  const count = Math.min(position.length, velocity.length, target.length) >> 1;
  const step = Math.min(dt, 0.05);
  const stiffness = pull * pull * 42;
  const keep = Math.exp(-drag * step);
  let energy = 0;
  for (let index = 0; index < count; index += 1) {
    const ix = index * 2;
    const iy = ix + 1;
    const vx =
      ((velocity[ix] as number) +
        ((target[ix] as number) - (position[ix] as number)) * stiffness * step) *
      keep;
    const vy =
      ((velocity[iy] as number) +
        ((target[iy] as number) - (position[iy] as number)) * stiffness * step) *
      keep;
    velocity[ix] = vx;
    velocity[iy] = vy;
    position[ix] = (position[ix] as number) + vx * step;
    position[iy] = (position[iy] as number) + vy * step;
    energy += Math.abs(vx) + Math.abs(vy);
  }
  return count === 0 ? 0 : energy / count;
}

// ── El cielo de la pareja: una estrella por invitado ────────────────────────

export interface GuestStar {
  /** Posición dentro de la carta (0–1). */
  x: number;
  y: number;
  /** Magnitud: 0 pequeña, 1 grande. */
  size: number;
  /** Con qué estrella anterior se une (índice), si se une con alguna. */
  link: number | undefined;
}

/**
 * Reparte `count` estrellas dentro del círculo de la carta celeste, sin que se
 * amontonen, y une cada una con la más cercana de las anteriores: sale una
 * sola constelación. La primera cae cerca del centro.
 */
export function guestSky(count: number, seed: number): GuestStar[] {
  const random = createRandom(seed || 1);
  const stars: GuestStar[] = [];
  const total = Math.max(0, Math.floor(count));
  for (let index = 0; index < total; index += 1) {
    let best: Point = [0.5, 0.5];
    let bestGap = -1;
    // Varios intentos: se queda el punto más lejos de sus vecinos.
    for (let attempt = 0; attempt < 14; attempt += 1) {
      const radius = (index === 0 ? 0.12 : 0.4) * Math.sqrt(random());
      const angle = random() * Math.PI * 2;
      const candidate: Point = [0.5 + Math.cos(angle) * radius, 0.5 + Math.sin(angle) * radius];
      let gap = 1;
      for (const other of stars) {
        gap = Math.min(gap, Math.hypot(other.x - candidate[0], other.y - candidate[1]));
      }
      if (gap > bestGap) {
        bestGap = gap;
        best = candidate;
      }
    }
    let link: number | undefined;
    let nearest = Number.POSITIVE_INFINITY;
    stars.forEach((other, otherIndex) => {
      const distance = Math.hypot(other.x - best[0], other.y - best[1]);
      if (distance < nearest) {
        nearest = distance;
        link = otherIndex;
      }
    });
    stars.push({ x: best[0], y: best[1], size: 0.35 + random() * 0.65, link });
  }
  return stars;
}

// ── Álbum: esfera de fotos ──────────────────────────────────────────────────

export interface SphereSpot {
  /** Giro horizontal y elevación, en grados. */
  yaw: number;
  pitch: number;
}

/**
 * Lugares repartidos de forma pareja sobre una esfera (espiral de Fibonacci),
 * sin llegar a los polos, donde las tarjetas se verían de canto.
 */
export function sphereSpots(count: number, maxPitch = 52): SphereSpot[] {
  const total = Math.max(1, Math.floor(count));
  const golden = 180 * (3 - Math.sqrt(5));
  const limit = Math.sin((maxPitch * Math.PI) / 180);
  return Array.from({ length: total }, (_, index) => {
    const t = total === 1 ? 0.5 : index / (total - 1);
    const pitch = (Math.asin((1 - 2 * t) * limit) * 180) / Math.PI;
    return { yaw: (index * golden) % 360, pitch };
  });
}

/**
 * Follaje de Jardín Nocturno: hojas y ramas dibujadas con cuentas, sin DOM.
 *
 * Todo sale de un generador con semilla, así el servidor y el navegador pintan
 * exactamente las mismas ramas (no hay saltos al hidratar) y las pruebas pueden
 * revisar la geometría.
 */

export type Point = readonly [number, number];

/** Polígono de un `clip-path: polygon(…px …px, …)` como lista de puntos. */
export function polygonPoints(clip: string): Point[] {
  return Array.from(clip.matchAll(/(-?[\d.]+)px\s+(-?[\d.]+)px/g), (match): Point => [
    Number(match[1]),
    Number(match[2]),
  ]);
}

/** `true` si el punto cae dentro del polígono (regla par-impar). */
export function insidePolygon(points: readonly Point[], [x, y]: Point): boolean {
  let inside = false;
  for (let a = 0, b = points.length - 1; a < points.length; b = a, a += 1) {
    const [xa, ya] = points[a] ?? [0, 0];
    const [xb, yb] = points[b] ?? [0, 0];
    if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
  }
  return inside;
}

/**
 * Avance (0–1) a partir del cual una máscara que crece ya cubre la pantalla
 * entera: `clipAt(avance)` da su `clip-path` en píxeles. Se busca de menor a
 * mayor y se pide que el paso siguiente también cubra (la hoja gira mientras
 * crece). Si nunca cubre, devuelve 1.
 */
export function coverPoint(
  clipAt: (progress: number) => string,
  size: { width: number; height: number },
  from = 0.4,
  step = 0.01,
): number {
  const corners: Point[] = [
    [0, 0],
    [size.width, 0],
    [0, size.height],
    [size.width, size.height],
  ];
  const covers = (progress: number) => {
    const points = polygonPoints(clipAt(progress));
    return points.length >= 3 && corners.every((corner) => insidePolygon(points, corner));
  };
  for (let progress = from; progress < 1; progress += step) {
    if (covers(progress) && covers(Math.min(1, progress + step))) {
      return Math.min(1, Number((progress + step).toFixed(3)));
    }
  }
  return 1;
}

const round = (value: number) => Math.round(value * 10) / 10;

/** Generador pseudoaleatorio con semilla (mulberry32). */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Una hoja: sale de `(x, y)`, apunta hacia `angle` y mide `length` × `width`. */
export function leafPath(
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
): string {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const tipX = x + cos * length;
  const tipY = y + sin * length;
  const midX = x + cos * length * 0.42;
  const midY = y + sin * length * 0.42;
  const sideX = -sin * width;
  const sideY = cos * width;
  return (
    `M${round(x)} ${round(y)}` +
    `Q${round(midX + sideX)} ${round(midY + sideY)} ${round(tipX)} ${round(tipY)}` +
    `Q${round(midX - sideX)} ${round(midY - sideY)} ${round(x)} ${round(y)}Z`
  );
}

export interface BranchSpec {
  from: Point;
  to: Point;
  /** Cuánto se comba el tallo, en unidades del dibujo (el signo da el lado). */
  bend?: number;
  /** Hojas a lo largo del tallo (sin contar la de la punta). */
  leaves: number;
  /** Largo de la hoja en la base del tallo. */
  size: number;
  /** Ancho de la hoja como fracción de su largo: 0.2 olivo, 0.34 laurel, 0.5 eucalipto. */
  girth?: number;
  /** Apertura de las hojas respecto al tallo, en radianes. */
  spread?: number;
  seed?: number;
}

export interface BranchPaths {
  stem: string;
  leaves: string;
}

/** Una rama: un tallo curvo con hojas alternas que se achican hacia la punta. */
export function branch(spec: BranchSpec): BranchPaths {
  const { from, to, bend = 0, leaves, size, girth = 0.34, spread = 0.85, seed = 1 } = spec;
  const random = seeded(seed);
  const [x0, y0] = from;
  const [x2, y2] = to;
  const dx = x2 - x0;
  const dy = y2 - y0;
  const length = Math.hypot(dx, dy) || 1;
  // Punto de control: el centro del tallo empujado hacia un lado.
  const x1 = (x0 + x2) / 2 + (-dy / length) * bend;
  const y1 = (y0 + y2) / 2 + (dx / length) * bend;

  const parts: string[] = [];
  for (let index = 1; index <= leaves; index += 1) {
    const t = 0.1 + (0.86 * index) / (leaves + 1);
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * x1 + t * t * x2;
    const y = u * u * y0 + 2 * u * t * y1 + t * t * y2;
    const tangent = Math.atan2(
      2 * u * (y1 - y0) + 2 * t * (y2 - y1),
      2 * u * (x1 - x0) + 2 * t * (x2 - x1),
    );
    const side = index % 2 === 0 ? 1 : -1;
    const leafLength = size * (1 - 0.5 * t) * (0.82 + random() * 0.36);
    const angle = tangent + side * (spread + (random() - 0.5) * 0.3);
    parts.push(leafPath(x, y, angle, leafLength, leafLength * girth));
  }
  // La hoja de la punta sigue al tallo.
  const tipAngle = Math.atan2(y2 - y1, x2 - x1);
  parts.push(leafPath(x2, y2, tipAngle, size * 0.62, size * 0.62 * girth));

  return {
    stem: `M${round(x0)} ${round(y0)}Q${round(x1)} ${round(y1)} ${round(x2)} ${round(y2)}`,
    leaves: parts.join(''),
  };
}

/** Varias ramas juntas en dos trazos: tallos y hojas. */
export function thicket(specs: readonly BranchSpec[]): BranchPaths {
  const built = specs.map(branch);
  return {
    stem: built.map((item) => item.stem).join(''),
    leaves: built.map((item) => item.leaves).join(''),
  };
}

/**
 * Contorno de hoja alrededor del origen `(0, 0)`, para la cortina y para las
 * máscaras de las fotos. Es una hoja lanceolada con la punta arriba, un poco
 * ladeada: el origen queda dentro y bien centrado.
 */
export function leafOutline(samples = 14, tilt = -0.42): Point[] {
  const count = Math.max(4, Math.round(samples));
  const cos = Math.cos(tilt);
  const sin = Math.sin(tilt);
  const turn = ([x, y]: Point): Point => [round(x * cos - y * sin), round(x * sin + y * cos)];
  const side = (sign: 1 | -1) =>
    Array.from({ length: count + 1 }, (_, index): Point => {
      const t = sign === 1 ? index / count : 1 - index / count;
      // Más ancha hacia la base que hacia la punta, como una hoja de laurel.
      const half = 0.56 * Math.sin(Math.PI * t ** 0.82) ** 0.9;
      return turn([sign * half, -1 + 2 * t]);
    });
  return [...side(1), ...side(-1).slice(1, -1)];
}

/**
 * La misma cantidad de puntos que `outline`, repartidos sobre el borde de un
 * rectángulo (en la misma dirección desde el centro). Entre los dos polígonos se
 * interpola la máscara de hoja que se abre hasta mostrar la foto completa.
 */
export function boxOutline(outline: readonly Point[]): Point[] {
  return outline.map(([x, y]) => {
    const reach = Math.max(Math.abs(x), Math.abs(y)) || 1;
    return [round(x / reach), round(y / reach)];
  });
}

/**
 * `clip-path` de la máscara de hoja para un avance de 0 a 1: en 0 es la hoja
 * (chica), en 1 es el rectángulo completo. Coordenadas en porcentaje.
 */
export function leafClip(
  progress: number,
  outline: readonly Point[],
  box: readonly Point[],
  startScale = 0.34,
): string {
  const p = Math.min(1, Math.max(0, progress));
  const points = outline.map(([x, y], index) => {
    const target = box[index] ?? [x, y];
    // La hoja crece y a la vez se estira hacia las esquinas del marco.
    const lx = x * (startScale + (1 - startScale) * p);
    const ly = y * (startScale + (1 - startScale) * p);
    // El destino va holgado (1.5): así el polígono final contiene el marco entero,
    // esquinas incluidas, y quitar la máscara al terminar no se nota.
    const px = lx + (target[0] * 1.5 - lx) * p * p;
    const py = ly + (target[1] * 1.5 - ly) * p * p;
    return `${round(50 + px * 50)}% ${round(50 + py * 50)}%`;
  });
  return `polygon(${points.join(',')})`;
}

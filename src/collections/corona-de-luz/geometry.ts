/**
 * Geometría de la corona de luz. Todo es puro (sin DOM): lo usan el lienzo
 * (`Crown.tsx`), la corona quieta en SVG (`art.tsx`) y las pruebas.
 *
 * La corona es una tiara de líneas en 3D, en unidades propias: un aro de radio
 * 1 con ocho picos (cuatro altos y cuatro bajos) cuyos lados cóncavos acaban en
 * punta. Al girarla (`yaw`) y asomarse desde arriba (`pitch`) se proyecta a la
 * pantalla; lo de enfrente brilla más que lo de atrás.
 */

/** Trazo de la corona: puntos `x, y, z` seguidos. `y` crece hacia arriba. */
export interface Stroke {
  points: Float32Array;
  /** Grosor relativo: el aro pesa más que la filigrana. */
  weight: number;
}

/** Punto donde descansa un destello: sobre un trazo, a una fracción de su largo. */
export interface Anchor {
  x: number;
  y: number;
  z: number;
  /** `true` en las puntas: ahí van las gemas, que brillan más. */
  gem: boolean;
}

export const PEAKS = 8;
const BAND = 0.15;
const TALL = 0.8;
const SHORT = 0.5;
const FLARE = 0.14;
const HALF_STEP = Math.PI / PEAKS;

/** Punto del manto de la corona: ángulo alrededor del eje, altura y apertura. */
const onMantle = (angle: number, y: number, radius: number): [number, number, number] => [
  Math.sin(angle) * radius,
  y,
  Math.cos(angle) * radius,
];

function ring(y: number, radius: number, samples: number): Float32Array {
  const points = new Float32Array((samples + 1) * 3);
  for (let index = 0; index <= samples; index += 1) {
    points.set(onMantle((index / samples) * Math.PI * 2, y, radius), index * 3);
  }
  return points;
}

/**
 * Medio pico: sube desde el aro (a un lado del eje del pico) hasta la punta.
 * El lado es cóncavo: se acerca al eje rápido y llega a la punta casi vertical.
 */
function side(
  axis: number,
  direction: 1 | -1,
  height: number,
  spread: number,
  samples: number,
): Float32Array {
  const points = new Float32Array((samples + 1) * 3);
  for (let index = 0; index <= samples; index += 1) {
    const u = index / samples;
    const angle = axis + direction * spread * (1 - u) ** 1.7;
    points.set(onMantle(angle, BAND + height * u, 1 + FLARE * u ** 1.5 * height), index * 3);
  }
  return points;
}

/** Altura de un pico sobre el aro: se alternan altos y bajos. */
export const peakHeight = (index: number) => (index % 2 === 0 ? TALL : SHORT);

/** Altura total de la corona (de la base a la punta más alta). */
export const CROWN_HEIGHT = BAND + TALL;

/**
 * Los trazos de la corona. `detail` es el número de puntos por lado de pico:
 * el lienzo usa más que el SVG quieto.
 */
export function crownStrokes(detail = 12): Stroke[] {
  const strokes: Stroke[] = [
    { points: ring(0, 1, detail * 5), weight: 1.5 },
    { points: ring(BAND, 1, detail * 5), weight: 1 },
  ];
  for (let peak = 0; peak < PEAKS; peak += 1) {
    const axis = (peak / PEAKS) * Math.PI * 2;
    const height = peakHeight(peak);
    for (const direction of [1, -1] as const) {
      strokes.push({ points: side(axis, direction, height, HALF_STEP, detail), weight: 1.15 });
      // Filigrana: un arco menor dentro de cada pico alto.
      if (peak % 2 === 0) {
        strokes.push({
          points: side(axis, direction, height * 0.52, HALF_STEP * 0.5, Math.ceil(detail * 0.6)),
          weight: 0.6,
        });
      }
    }
  }
  return strokes;
}

/** Las puntas de los picos, donde van las gemas. */
export function crownTips(): Anchor[] {
  return Array.from({ length: PEAKS }, (_, peak) => {
    const height = peakHeight(peak);
    const [x, y, z] = onMantle((peak / PEAKS) * Math.PI * 2, BAND + height, 1 + FLARE * height);
    return { x, y, z, gem: true };
  });
}

/** Generador con semilla (mulberry32): los destellos caen siempre en el mismo sitio. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Reparte `count` destellos sobre la corona: primero uno en cada punta (las
 * gemas) y el resto a lo largo de los trazos.
 */
export function crownAnchors(strokes: readonly Stroke[], count: number, seed = 15): Anchor[] {
  const anchors = crownTips().slice(0, Math.max(0, count));
  const random = seeded(seed);
  while (anchors.length < count) {
    const stroke = strokes[Math.floor(random() * strokes.length)];
    if (!stroke) break;
    const at = Math.floor(random() * (stroke.points.length / 3)) * 3;
    anchors.push({
      x: stroke.points[at] ?? 0,
      y: stroke.points[at + 1] ?? 0,
      z: stroke.points[at + 2] ?? 0,
      gem: false,
    });
  }
  return anchors;
}

/** Postura de la corona: giro sobre su eje y cuánto se mira desde arriba (radianes). */
export interface Pose {
  yaw: number;
  pitch: number;
}

/** Postura de reposo: un pico alto al frente, vista un poco desde arriba. */
export const REST_POSE: Pose = { yaw: 0, pitch: 0.3 };

export interface Projected {
  /** Posición en pantalla, en unidades de la corona (x a la derecha, y hacia abajo). */
  x: number;
  y: number;
  /** Profundidad: 1 al frente, −1 al fondo. */
  depth: number;
}

/**
 * Proyecta un punto de la corona. El centro del dibujo queda a media altura y
 * hay una perspectiva leve: lo de enfrente se ve algo más grande.
 */
export function project(x: number, y: number, z: number, pose: Pose, out: Projected): Projected {
  const cosYaw = Math.cos(pose.yaw);
  const sinYaw = Math.sin(pose.yaw);
  const turnedX = x * cosYaw + z * sinYaw;
  const turnedZ = z * cosYaw - x * sinYaw;
  const cosPitch = Math.cos(pose.pitch);
  const sinPitch = Math.sin(pose.pitch);
  const centeredY = y - CROWN_HEIGHT / 2;
  const depth = turnedZ * cosPitch + centeredY * sinPitch;
  const zoom = 1 + depth * 0.1;
  out.x = turnedX * zoom;
  out.y = -(centeredY * cosPitch - turnedZ * sinPitch) * zoom;
  out.depth = depth;
  return out;
}

/** Brillo de un punto según su profundidad: enfrente 1, al fondo `floor`. */
export const depthGlow = (depth: number, floor = 0.28) =>
  floor + (1 - floor) * Math.min(1, Math.max(0, (depth + 1) / 2));

/**
 * La corona como trazos SVG en una postura fija, separada en lo de enfrente y
 * lo de atrás (para pintarlo más tenue). Unidades: 100 por radio.
 */
export function crownPaths(pose: Pose = REST_POSE, detail = 7): { front: string; back: string } {
  const out: Projected = { x: 0, y: 0, depth: 0 };
  let front = '';
  let back = '';
  for (const stroke of crownStrokes(detail)) {
    let side: 'front' | 'back' | undefined;
    for (let at = 0; at < stroke.points.length; at += 3) {
      project(
        stroke.points[at] ?? 0,
        stroke.points[at + 1] ?? 0,
        stroke.points[at + 2] ?? 0,
        pose,
        out,
      );
      const next = out.depth >= 0 ? 'front' : 'back';
      const point = `${Math.round(out.x * 100)} ${Math.round(out.y * 100)}`;
      // Al cruzar de un lado al otro, el punto cierra un tramo y abre el siguiente.
      if (side && next !== side) {
        if (side === 'front') front += `L${point}`;
        else back += `L${point}`;
      }
      const command = next === side ? 'L' : 'M';
      if (next === 'front') front += `${command}${point}`;
      else back += `${command}${point}`;
      side = next;
    }
  }
  return { front, back };
}

/** Las gemas de la corona quieta: centro y brillo de cada punta, en unidades SVG. */
export function crownGems(pose: Pose = REST_POSE): { x: number; y: number; glow: number }[] {
  const out: Projected = { x: 0, y: 0, depth: 0 };
  return crownTips().map((tip) => {
    project(tip.x, tip.y, tip.z, pose, out);
    return {
      x: Math.round(out.x * 100),
      y: Math.round(out.y * 100),
      glow: Number(depthGlow(out.depth).toFixed(2)),
    };
  });
}

/** Arranque y final suaves. */
export const glide = (t: number) => t * t * (3 - 2 * t);

/**
 * Tramos de la apertura, sobre el avance 0–1 que da `Intro`:
 * los destellos se juntan, las líneas se encienden y la corona desciende.
 */
export function openingStages(progress: number): { gather: number; draw: number; drop: number } {
  const span = (from: number, to: number) =>
    Math.min(1, Math.max(0, (progress - from) / (to - from)));
  return {
    gather: glide(span(0.04, 0.5)),
    draw: glide(span(0.3, 0.72)),
    drop: glide(span(0.6, 0.94)),
  };
}

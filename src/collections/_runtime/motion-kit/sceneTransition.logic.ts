import {
  coverRadius,
  edgeClip,
  irisClip,
  shapeClip,
  waveProfile,
  type Point,
  type Size,
} from './curtain.logic';
import { clamp, lerp, progressIn } from './easings';

/**
 * Geometría de las transiciones entre capítulos (`SceneTransition`). Todo es
 * puro: recibe el avance (0–1) y el tamaño del escenario y devuelve, para el
 * panel que entra y para sus capas de adorno, el `clip-path`, el `transform` y
 * la opacidad que tocan. Reutiliza las cuentas de `curtain.logic` (iris,
 * borde con perfil, forma que crece).
 */
export const TRANSITION_PRESETS = [
  'brush',
  'leaf',
  'pageTurn',
  'wave',
  'iris',
  'petals',
  'stoneCurtain',
  'glowSweep',
  'blackout',
  'diagonalWipe',
  'sunset',
  'spin15',
] as const;

export type TransitionPreset = (typeof TRANSITION_PRESETS)[number];
export type TransitionMode = 'scrub' | 'play';
export type TransitionState = 'before' | 'during' | 'after';

export function isTransitionPreset(value: unknown): value is TransitionPreset {
  return typeof value === 'string' && (TRANSITION_PRESETS as readonly string[]).includes(value);
}

/** Lo que se escribe en una capa. Lo que falta se limpia. */
export interface LayerFrame {
  clip?: string;
  transform?: string;
  opacity?: number;
}

export interface TransitionFrame {
  /** El panel que entra (el suelo del capítulo siguiente y su contenido). */
  panel: LayerFrame;
  /** Capas de adorno, en el orden de `.mk-st__fx`. */
  fx: LayerFrame[];
}

/** Capas de adorno que usa cada transición. */
export const FX_COUNT: Record<TransitionPreset, number> = {
  brush: 1,
  leaf: 1,
  pageTurn: 2,
  wave: 1,
  iris: 1,
  petals: 4,
  stoneCurtain: 1,
  glowSweep: 1,
  blackout: 2,
  diagonalWipe: 2,
  sunset: 2,
  spin15: 1,
};

// ── Medidas del tramo ─────────────────────────────────────────────────────────

/** Pantallas de scroll que dura la transición. `play` necesita menos que `scrub`. */
export const transitionTravel = (wanted: number | undefined, mode: TransitionMode) =>
  clamp(Number.isFinite(wanted) ? (wanted as number) : mode === 'play' ? 0.45 : 0.9, 0.2, 3);

/**
 * Pantallas que la transición se monta sobre el final del capítulo anterior.
 * Con `hold`, todo el tramo: el capítulo anterior (un `Pinned`) sigue quieto debajo.
 */
export function transitionOverlap(wanted: number | undefined, travel: number, hold = false) {
  if (hold) return Number((1 + travel).toFixed(4));
  return clamp(Number.isFinite(wanted) ? (wanted as number) : 1, 0, 1 + travel);
}

/** Segundos de una transición con duración fija: entre 0.5 y 0.9. */
export const playSeconds = (wanted: number | undefined) =>
  clamp(Number.isFinite(wanted) ? (wanted as number) : 0.7, 0.5, 0.9);

/** Parte del tramo que hay que recorrer para que una transición `play` se dispare. */
export const PLAY_TRIGGER = 0.18;

/** Duración del fundido de respaldo (movimiento reducido y nivel `minimo`), en segundos. */
export const FADE_SECONDS = 0.2;

export const transitionState = (progress: number): TransitionState =>
  progress <= 0 ? 'before' : progress >= 1 ? 'after' : 'during';

// ── Utilidades ────────────────────────────────────────────────────────────────

const round = (value: number) => Math.round(value * 100) / 100;
const smooth = (t: number) => t * t * (3 - 2 * t);
/** Mitad lineal, mitad suavizado: sigue al dedo sin arrancar ni frenar en seco. */
const soft = (t: number) => lerp(t, smooth(t), 0.5);
const HIDDEN = 'inset(50%)';

/** Número entre 0 y 1 que siempre es el mismo para el mismo índice y semilla. */
export function noise(index: number, seed = 1): number {
  const value = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const percentPolygon = (points: readonly Point[]) =>
  `polygon(${points.map(([x, y]) => `${round(x)}% ${round(y)}%`).join(', ')})`;

const pixelPolygon = (points: readonly Point[]) =>
  points.length < 3
    ? HIDDEN
    : `polygon(${points.map(([x, y]) => `${round(x)}px ${round(y)}px`).join(', ')})`;

export function rotatePoints(points: readonly Point[], degrees: number): Point[] {
  const angle = (degrees * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return points.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos]);
}

// ── brush · pincelada ─────────────────────────────────────────────────────────

/** Franjas de la pincelada (en % del alto): desiguales, como cuatro pasadas de brocha. */
const BRUSH_BANDS = [0, 24, 52, 73, 100];
const BRUSH_DELAYS = [0, 0.2, 0.09, 0.3];
const BRUSH_WINDOW = 0.68;
const BRISTLES = 16;

/**
 * Frente de la pincelada: cada franja avanza de izquierda a derecha con su
 * retraso y termina en cerdas (dientes rectos de largo desigual, como una
 * brocha casi seca). Devuelve el contorno derecho, de arriba abajo.
 */
export function brushFront(progress: number, seed = 1): Point[] {
  const p = clamp(progress);
  const points: Point[] = [[-2, -2]];
  for (let band = 0; band < BRUSH_BANDS.length - 1; band += 1) {
    const top = band === 0 ? -2 : (BRUSH_BANDS[band] ?? 0);
    const bottom = band === BRUSH_BANDS.length - 2 ? 102 : (BRUSH_BANDS[band + 1] ?? 100);
    const delay = BRUSH_DELAYS[band] ?? 0;
    const local = smooth(progressIn(p, delay, delay + BRUSH_WINDOW));
    const tip = -34 + local * 170;
    for (let bristle = 0; bristle < BRISTLES; bristle += 1) {
      // Cerdas vecinas se parecen (hebras), y de vez en cuando una se queda corta (brocha seca).
      const strand = noise(band * 17 + Math.floor(bristle / 2), seed);
      const fine = noise(band * 31 + bristle, seed + 3);
      const dry = fine > 0.82 ? 9 : 0;
      // Las cerdas del centro de la franja llegan más lejos que las de la orilla.
      const belly = Math.sin((Math.PI * (bristle + 0.5)) / BRISTLES) ** 0.6;
      const x = tip - (1 - belly) * 14 - strand * 6 - fine * 3 - dry;
      points.push(
        [x, lerp(top, bottom, bristle / BRISTLES)],
        [x, lerp(top, bottom, (bristle + 1) / BRISTLES)],
      );
    }
  }
  points.push([-2, 102]);
  return points;
}

// ── leaf · hoja ───────────────────────────────────────────────────────────────

/** Hoja: punta afilada arriba, panza baja y una curva ligera hacia un lado. */
export function leafPoints(samples = 26): Point[] {
  const count = Math.max(6, Math.round(samples));
  const side = (sign: 1 | -1) =>
    Array.from({ length: count + 1 }, (_, index): Point => {
      const t = sign === 1 ? index / count : 1 - index / count;
      const half = 0.6 * Math.sin(Math.PI * t ** 0.72) ** 0.9;
      const bend = 0.14 * Math.sin(Math.PI * t);
      return [sign * half + bend, -1.15 + 2.1 * t];
    });
  return [...side(1), ...side(-1).slice(1, -1)];
}

// ── pageTurn · giro de página ─────────────────────────────────────────────────

/** Recorta un polígono convexo con un semiplano: conserva donde `(x − punto)·normal ≤ 0`. */
export function clipByHalfPlane(
  points: readonly Point[],
  point: Point,
  normal: Point,
  keepPositive = false,
): Point[] {
  const sign = keepPositive ? -1 : 1;
  const side = ([x, y]: Point) => sign * ((x - point[0]) * normal[0] + (y - point[1]) * normal[1]);
  const out: Point[] = [];
  for (let index = 0; index < points.length; index += 1) {
    const a = points[index];
    const b = points[(index + 1) % points.length];
    if (!a || !b) continue;
    const da = side(a);
    const db = side(b);
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
      const t = da / (da - db);
      out.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]);
    }
  }
  return out;
}

/** Reflejo de un punto respecto a la recta que pasa por `point` con normal unitaria `normal`. */
export function reflectPoint([x, y]: Point, point: Point, normal: Point): Point {
  const distance = (x - point[0]) * normal[0] + (y - point[1]) * normal[1];
  return [x - 2 * distance * normal[0], y - 2 * distance * normal[1]];
}

const TURN_ANGLE = (34 * Math.PI) / 180;

/**
 * Giro de página: la hoja vieja se levanta desde la esquina inferior derecha.
 * Devuelve la página nueva (lo ya descubierto), la solapa (el reverso de la
 * hoja vieja, doblado sobre sí mismo) y la sombra del doblez.
 */
export function pageTurn(progress: number, size: Size) {
  const p = clamp(progress);
  const normal: Point = [-Math.cos(TURN_ANGLE), -Math.sin(TURN_ANGLE)];
  const reach = (size.width * -normal[0] + size.height * -normal[1]) * 1.03;
  const fold: Point = [size.width + normal[0] * reach * p, size.height + normal[1] * reach * p];
  const rect: Point[] = [
    [0, 0],
    [size.width, 0],
    [size.width, size.height],
    [0, size.height],
  ];
  const page = clipByHalfPlane(rect, fold, normal);
  const flap = page.map((point) => reflectPoint(point, fold, normal));
  const band = reach * 0.07;
  const inner: Point = [fold[0] - normal[0] * band, fold[1] - normal[1] * band];
  const shadow = clipByHalfPlane(page, inner, normal, true);
  return { page, flap, shadow, fold };
}

// ── petals · flor ─────────────────────────────────────────────────────────────

/** Roseta de `petals` pétalos alrededor del origen; `inner` es el radio entre pétalos. */
export function rosettePoints(petals = 6, samples = 72, inner = 0.42, rotation = 0): Point[] {
  const count = Math.max(petals * 6, Math.round(samples));
  const turn = (rotation * Math.PI) / 180;
  return Array.from({ length: count }, (_, index): Point => {
    const angle = (index / count) * Math.PI * 2;
    const radius = inner + (1 - inner) * Math.abs(Math.cos((petals * angle) / 2)) ** 0.7;
    return [radius * Math.cos(angle + turn), radius * Math.sin(angle + turn)];
  });
}

const LOOSE_PETALS = [-42, 205, 96];

// ── stoneCurtain · tres losas ─────────────────────────────────────────────────

const SLAB_EDGES = [-2, 34, 67, 102];
const SLAB_DELAYS = [0.14, 0, 0.27];
const SLAB_WINDOW = 0.7;

/** Borde inferior (en % del alto) de cada losa: caen con peso, la del centro primero. */
export function slabDrops(progress: number): number[] {
  const p = clamp(progress);
  return SLAB_DELAYS.map((delay) => {
    const local = progressIn(p, delay, delay + SLAB_WINDOW);
    // Caída con gravedad: lenta al soltarse, rápida al llegar.
    return local <= 0 ? -2 : -2 + (0.35 * local + 0.65 * local * local) * 104;
  });
}

function slabPolygon(drops: readonly number[], lip = 0): string {
  const points: Point[] = [[-2, -2]];
  drops.forEach((drop, index) => {
    const y = drop <= -2 ? -2 : drop + lip;
    points.push([SLAB_EDGES[index] ?? 0, y], [SLAB_EDGES[index + 1] ?? 100, y]);
  });
  points.push([102, -2]);
  return percentPolygon(points);
}

// ── diagonales ────────────────────────────────────────────────────────────────

/** Banda inclinada entre `from` y `to` (% del ancho arriba); `skew` es cuánto se atrasa abajo. */
export function diagonalBand(from: number, to: number, skew: number): string {
  return percentPolygon([
    [from, 0],
    [to, 0],
    [to - skew, 100],
    [from - skew, 100],
  ]);
}

// ── blackout · apagón ─────────────────────────────────────────────────────────

/** Parpadeo del apagón: opacidad del negro en cada tramo (se sostiene, no se interpola). */
const BLACKOUT_STEPS: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.06, 0.55],
  [0.12, 0.15],
  [0.2, 0.85],
  [0.26, 0.4],
  [0.34, 1],
  [0.6, 0.35],
  [0.66, 0.9],
  [0.74, 0.2],
  [0.82, 0.55],
  [0.9, 0.08],
  [0.96, 0],
];

/** Opacidad del negro para un avance: cae a oscuras a trompicones y vuelve igual. */
export function blackoutDark(progress: number): number {
  const p = clamp(progress);
  let value = 0;
  for (const [at, opacity] of BLACKOUT_STEPS) {
    if (p >= at) value = opacity;
  }
  return value;
}

/** Momento del apagón en que el capítulo siguiente ya está debajo del negro. */
export const BLACKOUT_SWAP = 0.47;

// ── spin15 · giro ─────────────────────────────────────────────────────────────

/** Barrido de reloj: sector que crece desde las 12 en el sentido de las agujas. */
export function clockClip(progress: number): string {
  const sweep = clamp(progress) * 360;
  if (sweep <= 0) return HIDDEN;
  if (sweep >= 360) return 'none';
  const points: Point[] = [[50, 50]];
  for (let angle = 0; angle < sweep; angle += 12) points.push(clockPoint(angle));
  points.push(clockPoint(sweep));
  return percentPolygon(points);
}

function clockPoint(degrees: number): Point {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return [50 + 150 * Math.cos(angle), 50 + 150 * Math.sin(angle)];
}

/** Anillo con `ticks` marcas (las 15 vueltas), como SVG en línea para usar de máscara. */
export function tickRingSvg(ticks = 15): string {
  const count = Math.max(3, Math.round(ticks));
  const marks = Array.from({ length: count }, (_, index) => {
    const angle = round((index / count) * 360);
    const long = index === 0;
    return `<rect x="49.2" y="${long ? 1 : 4}" width="1.6" height="${long ? 13 : 8}" rx="0.8" transform="rotate(${angle} 50 50)"/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="34" fill="none" stroke="#000" stroke-width="0.6"/>${marks}</svg>`;
}

export const svgDataUri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

// ── El cuadro de cada transición ──────────────────────────────────────────────

const bell = (p: number, rise = 0.15, fall = 0.8) =>
  progressIn(p, 0, rise) * (1 - progressIn(p, fall, 1));

type Builder = (p: number, size: Size, origin: Point) => TransitionFrame;

const BUILDERS: Record<TransitionPreset, Builder> = {
  brush: (p) => ({
    panel: { clip: percentPolygon(brushFront(p, 1)) },
    // Una pasada más clara se adelanta: la brocha deja color antes de cubrir.
    fx: [{ clip: percentPolygon(brushFront(Math.min(1, p * 1.04 + 0.08), 5)), opacity: 1 }],
  }),

  leaf: (p, size, origin) => {
    // Crece despacio al principio: la hoja se reconoce antes de cubrir.
    const grown = p ** 1.9;
    const leaf = leafPoints();
    return {
      panel: {
        clip: shapeClip(grown, 'cover', size, rotatePoints(leaf, -32 + grown * 22), origin),
      },
      fx: [
        {
          clip: shapeClip(
            Math.min(1, grown + 0.07),
            'cover',
            size,
            rotatePoints(leaf, -14 + grown * 22),
            origin,
          ),
          opacity: 1,
        },
      ],
    };
  },

  pageTurn: (p, size) => {
    const turn = pageTurn(p, size);
    return {
      panel: { clip: pixelPolygon(turn.page) },
      fx: [
        { clip: pixelPolygon(turn.flap), opacity: 1 },
        { clip: pixelPolygon(turn.shadow), opacity: 1 - progressIn(p, 0.85, 1) },
      ],
    };
  },

  wave: (p) => ({
    panel: { clip: edgeClip(p, 'cover', waveProfile(24, 1.4, p * 0.8), 0.16) },
    fx: [
      {
        clip: edgeClip(Math.min(1, p + 0.07), 'cover', waveProfile(24, 1.4, 0.35 + p * 1.3), 0.16),
        opacity: 1,
      },
    ],
  }),

  iris: (p, size, origin) => {
    const open = soft(p);
    return {
      panel: { clip: irisClip(open, 'cover', size, origin) },
      fx: [{ clip: irisClip(Math.min(1, open + 0.022), 'cover', size, origin), opacity: 1 }],
    };
  },

  petals: (p, size, origin) => {
    const open = p ** 1.7;
    const reach = coverRadius(size, origin) * 0.85;
    const ox = origin[0] * size.width;
    const oy = origin[1] * size.height;
    const loose = LOOSE_PETALS.map((degrees, index): LayerFrame => {
      const angle = ((degrees + p * 40) * Math.PI) / 180;
      const distance = reach * (0.12 + p * 0.9);
      const x = round(ox + Math.cos(angle) * distance);
      const y = round(oy + Math.sin(angle) * distance + p * p * size.height * 0.18);
      return {
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${round(p * (200 + index * 80))}deg) scale(${round(0.6 + p * 0.8)})`,
        opacity: round(bell(p, 0.12, 0.75)),
      };
    });
    return {
      panel: {
        clip: shapeClip(open, 'cover', size, rosettePoints(6, 72, 0.42, open * 60), origin),
      },
      fx: [
        {
          clip: shapeClip(
            Math.min(1, open + 0.07),
            'cover',
            size,
            rosettePoints(6, 72, 0.42, open * 60 + 30),
            origin,
          ),
          opacity: 1,
        },
        ...loose,
      ],
    };
  },

  stoneCurtain: (p) => {
    const drops = slabDrops(p);
    return {
      panel: { clip: slabPolygon(drops) },
      // El canto de cada losa: una sombra que asoma por debajo.
      fx: [{ clip: slabPolygon(drops, 1.6), opacity: 1 }],
    };
  },

  glowSweep: (p, size) => {
    const skew = 22;
    const lead = p * (100 + skew);
    const strip = Math.max(140, size.width * 0.42);
    const angle =
      (Math.atan((skew / 100) * (size.width / Math.max(1, size.height))) * 180) / Math.PI;
    return {
      panel: { clip: diagonalBand(-2, lead, skew) },
      fx: [
        {
          transform: `translate3d(${round((lead / 100) * size.width - strip / 2)}px, 0, 0) skewX(${round(-angle)}deg)`,
          opacity: round(Math.sin(Math.PI * p) ** 0.5),
        },
      ],
    };
  },

  blackout: (p) => {
    const lit = progressIn(p, 0.6, 0.9);
    return {
      panel: { clip: 'none', opacity: p >= BLACKOUT_SWAP ? 1 : 0 },
      fx: [
        { opacity: blackoutDark(p) },
        // El tubo: se enciende a lo ancho justo antes de que vuelva la luz.
        {
          transform: `scaleX(${round(progressIn(p, 0.36, 0.62))})`,
          opacity: p < 0.36 ? 0 : round((1 - lit) * (blackoutDark(p + 0.03) > 0.5 ? 1 : 0.45)),
        },
      ],
    };
  },

  diagonalWipe: (p) => {
    const skew = 28;
    const lead = p * (100 + skew + 16) - 16;
    return {
      panel: { clip: diagonalBand(-2, lead, skew) },
      // Una franja de acento pegada al borde y, tras un hueco, un filo del color que entra.
      fx: [
        { clip: diagonalBand(lead, lead + 8, skew), opacity: 1 },
        { clip: diagonalBand(lead + 11.5, lead + 14, skew), opacity: 1 },
      ],
    };
  },

  sunset: (p) => {
    const top = (1 - p) * 100;
    return {
      panel: { clip: `inset(${round(top)}% 0 0 0)` },
      fx: [
        // Toda la escena anterior se entibia antes de que el horizonte la cubra.
        { opacity: round(Math.sin(Math.PI * clamp(p * 1.15)) * 0.6) },
        // El resplandor que monta sobre el borde (46 % del alto: ver `SceneTransition.css`).
        { transform: `translate3d(0, ${round((top - 46) / 0.46)}%, 0)`, opacity: 1 },
      ],
    };
  },

  spin15: (p) => ({
    panel: { clip: clockClip(p) },
    fx: [
      {
        transform: `rotate(${round(p * 540)}deg) scale(${round(0.55 + p * 0.75)})`,
        opacity: round(bell(p, 0.12, 0.78)),
      },
    ],
  }),
};

/**
 * Qué pintar en el panel y en sus capas de adorno para un avance.
 * En 0 el panel no existe; en 1 lo cubre todo y los adornos ya se fueron.
 */
export function transitionFrame(
  preset: TransitionPreset,
  progress: number,
  size: Size,
  origin: Point = [0.5, 0.5],
): TransitionFrame {
  const p = clamp(progress);
  const count = FX_COUNT[preset];
  if (p <= 0) {
    return {
      panel: { clip: HIDDEN, opacity: 0 },
      fx: Array.from({ length: count }, () => ({ opacity: 0 })),
    };
  }
  if (p >= 1) {
    return {
      panel: { clip: 'none', opacity: 1 },
      fx: Array.from({ length: count }, () => ({ opacity: 0 })),
    };
  }
  const frame = BUILDERS[preset](p, size, origin);
  return { panel: { opacity: 1, ...frame.panel }, fx: frame.fx };
}

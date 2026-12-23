import { clamp } from './easings';
import { PARTICLE_BUDGET, particleCount, type MotionLevel } from './levels';

/**
 * Física de `Particles`, sin DOM: un campo de partículas guardado en arreglos
 * tipados (no se crea ningún objeto por cuadro) y el muestreo de figuras.
 *
 * El campo tiene tres grupos, en este orden dentro de los arreglos:
 *   1. ambiente  — las partículas de siempre (pétalos que caen, luciérnagas…);
 *   2. ráfaga    — las que lanza `emitBurst` y mueren solas;
 *   3. polvo     — puntos pequeños que solo existen mientras se forma una figura.
 */

export const PARTICLE_KINDS = ['petals', 'fireflies', 'stars', 'confetti', 'bubbles'] as const;

export type ParticleKind = (typeof PARTICLE_KINDS)[number];

/** Puntos máximos al formar una figura (monograma, nombres). */
export const SHAPE_POINT_BUDGET = { mobile: 3000, desktop: 6000 } as const;

/** Puntos de figura permitidos: todos en `cine`, un tercio en `suave`, ninguno en `minimo`. */
export function shapePointBudget(level: MotionLevel, isMobile: boolean): number {
  if (level === 'minimo') return 0;
  const budget = isMobile ? SHAPE_POINT_BUDGET.mobile : SHAPE_POINT_BUDGET.desktop;
  return level === 'suave' ? Math.round(budget / 3) : budget;
}

/**
 * Partículas de una ráfaga. Usa lo que sobra del presupuesto de pantalla; si el
 * ambiente ya lo ocupa todo, quedan 24 (viven menos de tres segundos).
 */
export function burstBudget(level: MotionLevel, ambient: number, isMobile: boolean): number {
  if (level === 'minimo') return 0;
  const budget = particleCount(
    level,
    isMobile ? PARTICLE_BUDGET.mobile : PARTICLE_BUDGET.desktop,
    isMobile,
  );
  const wanted = level === 'suave' ? 32 : 96;
  return Math.max(24, Math.min(wanted, budget - ambient));
}

/** Generador pseudoaleatorio con semilla (mulberry32): mismo resultado en cada visita y en las pruebas. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Figuras ──────────────────────────────────────────────────────────────────

/** Una figura muestreada: puntos `x, y` (0–1 dentro de su caja) y la proporción ancho/alto de la caja. */
export interface ShapeSample {
  /** Pares `x, y` seguidos. Vienen barajados: cualquier tramo inicial cubre toda la figura. */
  points: Float32Array;
  aspect: number;
}

export const EMPTY_SHAPE: ShapeSample = { points: new Float32Array(0), aspect: 1 };

/**
 * Convierte los píxeles de una imagen RGBA en puntos. Toma los píxeles con alfa
 * mayor o igual a `threshold` sobre una rejilla, los baraja (con semilla fija) y
 * devuelve como mucho `max`, normalizados a la caja que ocupa la figura.
 */
export function pointsFromAlpha(
  data: ArrayLike<number>,
  width: number,
  height: number,
  max: number,
  threshold = 128,
): ShapeSample {
  const limit = Math.floor(max);
  if (width <= 0 || height <= 0 || limit <= 0) return EMPTY_SHAPE;

  let opaque = 0;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if ((data[(y * width + x) * 4 + 3] as number) < threshold) continue;
      opaque += 1;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (opaque === 0) return EMPTY_SHAPE;

  // Rejilla lo bastante fina para juntar al menos `limit` puntos (si los hay).
  const step = Math.max(1, Math.floor(Math.sqrt(opaque / limit)));
  const boxWidth = maxX - minX + 1;
  const boxHeight = maxY - minY + 1;
  const found: number[] = [];
  for (let y = minY; y <= maxY; y += step) {
    for (let x = minX; x <= maxX; x += step) {
      if ((data[(y * width + x) * 4 + 3] as number) < threshold) continue;
      found.push((x - minX + 0.5) / boxWidth, (y - minY + 0.5) / boxHeight);
    }
  }

  // Baraja (Fisher–Yates) para que recortar a `limit` no se coma la parte de abajo.
  const total = found.length / 2;
  const random = createRandom(total * 31 + width * 7 + height);
  for (let index = total - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const x = found[index * 2] as number;
    const y = found[index * 2 + 1] as number;
    found[index * 2] = found[other * 2] as number;
    found[index * 2 + 1] = found[other * 2 + 1] as number;
    found[other * 2] = x;
    found[other * 2 + 1] = y;
  }

  const kept = Math.min(total, limit);
  return { points: Float32Array.from(found.slice(0, kept * 2)), aspect: boxWidth / boxHeight };
}

/** Dónde se arma la figura dentro del lienzo. */
export interface ShapeLayout {
  /** Centro, como fracción del lienzo (0–1). Por defecto, el centro. */
  x?: number;
  y?: number;
  /** Parte del lienzo que puede ocupar la figura (0–1). Por defecto 0.8. */
  fit?: number;
}

// ── Campo ────────────────────────────────────────────────────────────────────

export const DEAD = 0;
export const AMBIENT = 1;
export const BURST = 2;
export const DUST = 3;

interface KindConfig {
  /** Tamaño en píxeles CSS (mínimo, máximo). */
  size: readonly [number, number];
  /** Velocidad vertical natural en px/s (positivo cae, negativo sube). */
  fall: readonly [number, number];
  /** Vaivén horizontal: amplitud en px/s y frecuencia. */
  sway: number;
  swayFrequency: number;
  /** Giro y volteo máximos, en rad/s. */
  spin: number;
  flip: number;
  /** Si es mayor que 0, la partícula vive alrededor de un punto fijo y vuelve a él. */
  home: number;
  /** Paseo alrededor del punto fijo, en px/s. */
  wander: number;
  /** Qué tan rápido retoma su movimiento natural tras un empujón (1/s). */
  relax: number;
  burst: {
    speed: readonly [number, number];
    gravity: number;
    drag: number;
    life: readonly [number, number];
    /** Sesgo hacia arriba de la ráfaga (0 = redonda, 1 = cono hacia arriba). */
    lift: number;
  };
}

export const KIND_CONFIG: Record<ParticleKind, KindConfig> = {
  petals: {
    size: [6, 14],
    fall: [22, 58],
    sway: 26,
    swayFrequency: 0.9,
    spin: 1.1,
    flip: 2.4,
    home: 0,
    wander: 0,
    relax: 2.2,
    burst: { speed: [80, 360], gravity: 150, drag: 1.5, life: [2, 3], lift: 0.55 },
  },
  fireflies: {
    size: [1.6, 3.4],
    fall: [0, 0],
    sway: 0,
    swayFrequency: 0,
    spin: 0,
    flip: 0,
    home: 0.35,
    wander: 16,
    relax: 1.6,
    burst: { speed: [40, 240], gravity: -12, drag: 2.2, life: [1.4, 2.4], lift: 0 },
  },
  stars: {
    size: [0.7, 2.4],
    fall: [0, 0],
    sway: 0,
    swayFrequency: 0,
    spin: 0.25,
    flip: 0,
    home: 2.6,
    wander: 1.2,
    relax: 3,
    burst: { speed: [60, 320], gravity: 0, drag: 2.6, life: [1, 1.9], lift: 0 },
  },
  confetti: {
    size: [6, 11],
    fall: [70, 150],
    sway: 34,
    swayFrequency: 1.6,
    spin: 4.5,
    flip: 7,
    home: 0,
    wander: 0,
    relax: 2.6,
    burst: { speed: [220, 720], gravity: 620, drag: 1.3, life: [1.8, 2.8], lift: 0.75 },
  },
  bubbles: {
    size: [4, 17],
    fall: [-52, -14],
    sway: 14,
    swayFrequency: 1.1,
    spin: 0,
    flip: 0,
    home: 0,
    wander: 0,
    relax: 2,
    burst: { speed: [50, 260], gravity: -90, drag: 2, life: [1.4, 2.4], lift: 0.2 },
  },
};

/** Radio (px) dentro del que el dedo o el cursor empujan a las partículas. */
export const POINTER_RADIUS = 120;
const POINTER_FORCE = 1500;
const FORM_STIFFNESS = 22;
const FORM_SWIRL = 0.22;
/** Velocidad (px/s) a la que una partícula ya brilla al máximo mientras viaja. */
const GLOW_SPEED = 420;
const MAX_STEP = 1 / 30;

export interface FieldOptions {
  kind: ParticleKind;
  width: number;
  height: number;
  /** Partículas de ambiente. */
  ambient: number;
  /** Lugares para ráfagas. */
  burst: number;
  /** Lugares para el polvo de las figuras. */
  dust: number;
  /** Cuántos colores hay en la paleta (cada partícula guarda el índice del suyo). */
  colors: number;
  seed?: number;
}

export interface ParticleField {
  kind: ParticleKind;
  width: number;
  height: number;
  ambient: number;
  burst: number;
  dust: number;
  /** Total de lugares: `ambient + burst + dust`. */
  capacity: number;
  colors: number;
  time: number;
  /** `true` mientras las partículas viajan a una figura o la sostienen. */
  forming: boolean;
  formStart: number;
  /** Polvo en uso por la figura actual. */
  dustInUse: number;
  shape: ShapeSample | null;
  layout: ShapeLayout;
  burstCursor: number;
  random: () => number;
  state: Uint8Array;
  color: Uint8Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  /** Punto fijo (luciérnagas, estrellas). */
  hx: Float32Array;
  hy: Float32Array;
  /** Destino al formar una figura. */
  tx: Float32Array;
  ty: Float32Array;
  size: Float32Array;
  /** Velocidad vertical natural de cada partícula. */
  drift: Float32Array;
  rot: Float32Array;
  spin: Float32Array;
  /** Ángulo de volteo (pétalos y confeti giran sobre su eje). */
  flip: Float32Array;
  flipSpeed: Float32Array;
  phase: Float32Array;
  /** Número fijo 0–1 de cada partícula: le da su carácter (ritmo, demora, brillo). */
  seed: Float32Array;
  /** Ráfaga y polvo que se va: segundos que le quedan. `-1` = no caduca. */
  life: Float32Array;
  maxLife: Float32Array;
  age: Float32Array;
  /** Salida de cada cuadro: opacidad 0–1 y brillo por velocidad 0–1. */
  alpha: Float32Array;
  glow: Float32Array;
}

const between = (random: () => number, [min, max]: readonly [number, number]) =>
  min + (max - min) * random();

function seedAmbient(field: ParticleField, index: number): void {
  const config = KIND_CONFIG[field.kind];
  const { random } = field;
  // El tamaño hace de profundidad: lo grande está cerca y se mueve más rápido.
  const depth = random();
  field.state[index] = AMBIENT;
  field.color[index] = index % field.colors;
  field.x[index] = random() * field.width;
  field.y[index] = random() * field.height;
  field.hx[index] = field.x[index] as number;
  field.hy[index] = field.y[index] as number;
  field.vx[index] = 0;
  field.vy[index] = 0;
  field.size[index] = config.size[0] + (config.size[1] - config.size[0]) * depth * depth;
  field.drift[index] = config.fall[0] + (config.fall[1] - config.fall[0]) * depth;
  field.rot[index] = random() * Math.PI * 2;
  field.spin[index] = (random() * 2 - 1) * config.spin;
  field.flip[index] = random() * Math.PI * 2;
  field.flipSpeed[index] = (0.4 + random() * 0.6) * config.flip;
  field.phase[index] = random() * Math.PI * 2;
  field.seed[index] = random();
  field.life[index] = -1;
  field.maxLife[index] = 1;
  field.age[index] = 0;
  field.alpha[index] = 0;
  field.glow[index] = 0;
}

export function createField(options: FieldOptions): ParticleField {
  const ambient = Math.max(0, Math.floor(options.ambient));
  const burst = Math.max(0, Math.floor(options.burst));
  const dust = Math.max(0, Math.floor(options.dust));
  const capacity = ambient + burst + dust;
  const floats = () => new Float32Array(capacity);
  const field: ParticleField = {
    kind: options.kind,
    width: Math.max(1, options.width),
    height: Math.max(1, options.height),
    ambient,
    burst,
    dust,
    capacity,
    colors: Math.max(1, Math.floor(options.colors)),
    time: 0,
    forming: false,
    formStart: 0,
    dustInUse: 0,
    shape: null,
    layout: {},
    burstCursor: 0,
    random: createRandom(options.seed ?? 20250214),
    state: new Uint8Array(capacity),
    color: new Uint8Array(capacity),
    x: floats(),
    y: floats(),
    vx: floats(),
    vy: floats(),
    hx: floats(),
    hy: floats(),
    tx: floats(),
    ty: floats(),
    size: floats(),
    drift: floats(),
    rot: floats(),
    spin: floats(),
    flip: floats(),
    flipSpeed: floats(),
    phase: floats(),
    seed: floats(),
    life: floats(),
    maxLife: floats(),
    age: floats(),
    alpha: floats(),
    glow: floats(),
  };
  for (let index = 0; index < ambient; index += 1) seedAmbient(field, index);
  return field;
}

/** Ajusta el campo a un lienzo de otro tamaño conservando la posición relativa de cada partícula. */
export function resizeField(field: ParticleField, width: number, height: number): void {
  const nextWidth = Math.max(1, width);
  const nextHeight = Math.max(1, height);
  if (nextWidth === field.width && nextHeight === field.height) return;
  const scaleX = nextWidth / field.width;
  const scaleY = nextHeight / field.height;
  for (let index = 0; index < field.capacity; index += 1) {
    field.x[index] = (field.x[index] as number) * scaleX;
    field.y[index] = (field.y[index] as number) * scaleY;
    field.hx[index] = (field.hx[index] as number) * scaleX;
    field.hy[index] = (field.hy[index] as number) * scaleY;
  }
  field.width = nextWidth;
  field.height = nextHeight;
  if (field.forming && field.shape) placeTargets(field);
}

function placeTargets(field: ParticleField): void {
  const shape = field.shape;
  if (!shape) return;
  const total = shape.points.length >> 1;
  if (total === 0) return;
  const fit = clamp(field.layout.fit ?? 0.8, 0.05, 1);
  const boxWidth = Math.min(field.width * fit, field.height * fit * shape.aspect);
  const boxHeight = boxWidth / shape.aspect;
  const left = field.width * (field.layout.x ?? 0.5) - boxWidth / 2;
  const top = field.height * (field.layout.y ?? 0.5) - boxHeight / 2;
  const dustStart = field.ambient + field.burst;
  const movers = field.ambient + field.dustInUse;
  for (let mover = 0; mover < movers; mover += 1) {
    const index = mover < field.ambient ? mover : dustStart + (mover - field.ambient);
    const point = (mover % total) * 2;
    field.tx[index] = left + (shape.points[point] as number) * boxWidth;
    field.ty[index] = top + (shape.points[point + 1] as number) * boxHeight;
  }
}

/**
 * Manda las partículas a formar una figura; con `null` la sueltan y vuelven a
 * lo suyo. Si la figura tiene más puntos que partículas de ambiente, el resto
 * se cubre con polvo (hasta el presupuesto de polvo del campo).
 */
export function setShape(
  field: ParticleField,
  shape: ShapeSample | null,
  layout: ShapeLayout = {},
): void {
  const total = shape ? shape.points.length >> 1 : 0;
  const dustStart = field.ambient + field.burst;
  const { random } = field;

  if (!shape || total === 0) {
    if (!field.forming) return;
    field.forming = false;
    field.shape = null;
    const centerX = field.width * (field.layout.x ?? 0.5);
    const centerY = field.height * (field.layout.y ?? 0.5);
    for (let mover = 0; mover < field.ambient + field.dustInUse; mover += 1) {
      const index = mover < field.ambient ? mover : dustStart + (mover - field.ambient);
      if (field.state[index] === DEAD) continue;
      // Se dispersan desde el centro de la figura, cada una con su fuerza.
      const dx = (field.x[index] as number) - centerX;
      const dy = (field.y[index] as number) - centerY;
      const distance = Math.hypot(dx, dy) || 1;
      const kick = 90 + random() * 260;
      field.vx[index] = (field.vx[index] as number) + (dx / distance) * kick;
      field.vy[index] = (field.vy[index] as number) + (dy / distance) * kick;
      if (field.state[index] === DUST) {
        const life = 0.7 + random() * 0.8;
        field.life[index] = life;
        field.maxLife[index] = life;
      }
    }
    field.dustInUse = 0;
    return;
  }

  const wantedDust = Math.min(field.dust, Math.max(0, total - field.ambient));
  for (let slot = 0; slot < field.dust; slot += 1) {
    const index = dustStart + slot;
    if (slot >= wantedDust) {
      // Polvo de una figura anterior más grande: se desvanece.
      if (field.state[index] === DUST && (field.life[index] as number) < 0) {
        field.life[index] = 0.6;
        field.maxLife[index] = 0.6;
      }
      continue;
    }
    if (field.state[index] !== DUST) {
      field.state[index] = DUST;
      field.color[index] = slot % field.colors;
      field.x[index] = random() * field.width;
      field.y[index] = random() * field.height;
      field.vx[index] = 0;
      field.vy[index] = 0;
      field.size[index] = 1 + random() * 1.2;
      field.phase[index] = random() * Math.PI * 2;
      field.seed[index] = random();
      field.age[index] = 0;
      field.alpha[index] = 0;
      field.glow[index] = 0;
    }
    field.life[index] = -1;
    field.maxLife[index] = 1;
  }

  field.shape = shape;
  field.layout = layout;
  field.dustInUse = wantedDust;
  field.forming = true;
  field.formStart = field.time;
  placeTargets(field);
}

/**
 * Recorta el polvo de la figura a `keep` puntos; los demás se desvanecen. Como
 * los puntos vienen barajados, la figura se sigue leyendo, solo con menos grano.
 * Lo usa el lienzo cuando el dispositivo no alcanza a pintar a tiempo.
 */
export function trimDust(field: ParticleField, keep: number): void {
  const next = Math.max(0, Math.min(field.dustInUse, Math.floor(keep)));
  const dustStart = field.ambient + field.burst;
  for (let slot = next; slot < field.dustInUse; slot += 1) {
    const index = dustStart + slot;
    if (field.state[index] === DUST && (field.life[index] as number) < 0) {
      field.life[index] = 0.5;
      field.maxLife[index] = 0.5;
    }
  }
  field.dustInUse = next;
}

/** Lanza una ráfaga desde `(x, y)` (píxeles del lienzo). Recicla las más viejas si no hay lugar. */
export function emitBurst(
  field: ParticleField,
  x: number,
  y: number,
  amount = field.burst,
): number {
  const config = KIND_CONFIG[field.kind];
  const emitted = Math.min(field.burst, Math.max(0, Math.floor(amount)));
  const { random } = field;
  for (let count = 0; count < emitted; count += 1) {
    const index = field.ambient + field.burstCursor;
    field.burstCursor = (field.burstCursor + 1) % field.burst;
    const depth = random();
    // Con `lift`, los ángulos se cierran en un abanico hacia arriba.
    const spread = Math.PI * (1 - config.burst.lift * 0.62);
    const angle = -Math.PI / 2 + (random() * 2 - 1) * spread;
    const speed = between(random, config.burst.speed);
    const life = between(random, config.burst.life);
    field.state[index] = BURST;
    field.color[index] = Math.floor(random() * field.colors) % field.colors;
    field.x[index] = x;
    field.y[index] = y;
    field.vx[index] = Math.cos(angle) * speed;
    field.vy[index] = Math.sin(angle) * speed;
    field.size[index] = config.size[0] + (config.size[1] - config.size[0]) * depth;
    field.rot[index] = random() * Math.PI * 2;
    field.spin[index] = (random() * 2 - 1) * Math.max(config.spin, 1.5) * 1.6;
    field.flip[index] = random() * Math.PI * 2;
    field.flipSpeed[index] = (0.5 + random()) * config.flip;
    field.phase[index] = random() * Math.PI * 2;
    field.seed[index] = random();
    field.life[index] = life;
    field.maxLife[index] = life;
    field.age[index] = 0;
    field.alpha[index] = 1;
    field.glow[index] = 1;
  }
  return emitted;
}

/** Empujón único (un toque): aparta de `(x, y)` a lo que esté dentro del radio. */
export function pushFrom(
  field: ParticleField,
  x: number,
  y: number,
  radius = POINTER_RADIUS * 1.4,
  strength = 360,
): void {
  const radiusSquared = radius * radius;
  for (let index = 0; index < field.capacity; index += 1) {
    if (field.state[index] === DEAD) continue;
    const dx = (field.x[index] as number) - x;
    const dy = (field.y[index] as number) - y;
    const distanceSquared = dx * dx + dy * dy;
    if (distanceSquared >= radiusSquared) continue;
    const distance = Math.sqrt(distanceSquared) || 1;
    const push = (1 - distance / radius) * strength;
    field.vx[index] = (field.vx[index] as number) + (dx / distance) * push;
    field.vy[index] = (field.vy[index] as number) + (dy / distance) * push;
  }
}

/** Dedo o cursor sobre el lienzo, en píxeles del lienzo. Se reutiliza el mismo objeto. */
export interface PointerState {
  x: number;
  y: number;
  active: boolean;
}

function ambientAlpha(kind: ParticleKind, time: number, seed: number, phase: number): number {
  switch (kind) {
    case 'fireflies': {
      const pulse = 0.5 + 0.5 * Math.sin(time * (0.9 + seed * 1.6) + phase);
      return 0.25 + 0.75 * pulse * pulse;
    }
    case 'stars':
      return 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * (0.5 + seed * 2.2) + phase));
    case 'bubbles':
      return 0.4 + seed * 0.45;
    case 'petals':
      return 0.7 + seed * 0.3;
    default:
      return 1;
  }
}

/** Avanza el campo `deltaSeconds`. No crea objetos: se puede llamar en cada cuadro. */
export function stepField(
  field: ParticleField,
  deltaSeconds: number,
  pointer: PointerState | null = null,
): void {
  const dt = clamp(deltaSeconds, 0, MAX_STEP);
  if (dt === 0) return;
  field.time += dt;

  const config = KIND_CONFIG[field.kind];
  const { time, width, height, forming } = field;
  const relax = 1 - Math.exp(-config.relax * dt);
  const sinceForm = time - field.formStart;
  const pointerOn = pointer?.active === true;
  const pointerX = pointer?.x ?? 0;
  const pointerY = pointer?.y ?? 0;
  const radiusSquared = POINTER_RADIUS * POINTER_RADIUS;
  const burstStart = field.ambient;

  for (let index = 0; index < field.capacity; index += 1) {
    const state = field.state[index] as number;
    if (state === DEAD) continue;

    let x = field.x[index] as number;
    let y = field.y[index] as number;
    let vx = field.vx[index] as number;
    let vy = field.vy[index] as number;
    const seed = field.seed[index] as number;
    const phase = field.phase[index] as number;
    const size = field.size[index] as number;

    if (state === BURST) {
      const life = (field.life[index] as number) - dt;
      if (life <= 0) {
        field.state[index] = DEAD;
        continue;
      }
      const drag = Math.exp(-config.burst.drag * dt);
      vy += config.burst.gravity * dt;
      vx *= drag;
      vy *= drag;
      // Al frenar, pétalos y confeti planean de lado a lado.
      vx += Math.sin(time * 3 + phase) * config.sway * 2 * dt;
      field.life[index] = life;
      field.rot[index] = (field.rot[index] as number) + (field.spin[index] as number) * dt;
      field.flip[index] = (field.flip[index] as number) + (field.flipSpeed[index] as number) * dt;
      field.alpha[index] = Math.min(1, life / 0.5);
      field.glow[index] = life / (field.maxLife[index] as number);
    } else {
      const isDust = state === DUST;
      const dying = isDust && (field.life[index] as number) >= 0;
      const traveling =
        forming && !dying && (isDust || index < burstStart) && sinceForm >= seed * 0.55;

      if (traveling) {
        // Resorte amortiguado hacia el destino, con un poco de remolino al llegar.
        const breathe = Math.sin(time * 1.7 + phase) * 0.7;
        const dx = (field.tx[index] as number) + breathe - x;
        const dy = (field.ty[index] as number) + Math.cos(time * 1.3 + phase) * 0.7 - y;
        const stiffness = FORM_STIFFNESS * (0.5 + seed);
        const damping = 2 * Math.sqrt(stiffness) * 0.82;
        vx += (dx * stiffness - dy * stiffness * FORM_SWIRL - vx * damping) * dt;
        vy += (dy * stiffness + dx * stiffness * FORM_SWIRL - vy * damping) * dt;
      } else if (isDust) {
        const drag = Math.exp(-1.8 * dt);
        vx *= drag;
        vy *= drag;
      } else if (config.home > 0) {
        const angle = phase + time * (0.3 + seed * 0.5) + Math.sin(time * 0.7 + seed * 20) * 1.3;
        const wantedX =
          Math.cos(angle) * config.wander + ((field.hx[index] as number) - x) * config.home;
        const wantedY =
          Math.sin(angle) * config.wander * 0.7 + ((field.hy[index] as number) - y) * config.home;
        vx += (wantedX - vx) * relax;
        vy += (wantedY - vy) * relax;
      } else {
        const wantedX = Math.sin(time * config.swayFrequency * (0.6 + seed) + phase) * config.sway;
        vx += (wantedX - vx) * relax;
        vy += ((field.drift[index] as number) - vy) * relax;
      }

      if (pointerOn) {
        const dx = x - pointerX;
        const dy = y - pointerY;
        const distanceSquared = dx * dx + dy * dy;
        if (distanceSquared < radiusSquared) {
          const distance = Math.sqrt(distanceSquared) || 1;
          const push = (1 - distance / POINTER_RADIUS) * POINTER_FORCE * dt;
          vx += (dx / distance) * push;
          vy += (dy / distance) * push;
        }
      }

      const glow = clamp(Math.hypot(vx, vy) / GLOW_SPEED);
      field.glow[index] = traveling || isDust ? glow : 0;

      if (isDust) {
        const age = (field.age[index] as number) + dt;
        field.age[index] = age;
        let alpha = Math.min(1, age / 0.45) * (0.5 + 0.5 * glow);
        if (dying) {
          const life = (field.life[index] as number) - dt;
          if (life <= 0) {
            field.state[index] = DEAD;
            continue;
          }
          field.life[index] = life;
          alpha *= life / (field.maxLife[index] as number);
        }
        field.alpha[index] = alpha;
      } else {
        field.rot[index] = (field.rot[index] as number) + (field.spin[index] as number) * dt;
        field.flip[index] = (field.flip[index] as number) + (field.flipSpeed[index] as number) * dt;
        const natural = ambientAlpha(field.kind, time, seed, phase);
        field.alpha[index] = traveling ? Math.max(natural, 0.6 + 0.4 * glow) : natural;
      }
    }

    x += vx * dt;
    y += vy * dt;

    // Las que no tienen punto fijo dan la vuelta al salir del lienzo.
    if (state === AMBIENT && config.home === 0 && !forming) {
      const margin = size * 2 + 4;
      if (y > height + margin) {
        y = -margin;
        x = field.random() * width;
      } else if (y < -margin) {
        y = height + margin;
        x = field.random() * width;
      }
      if (x > width + margin) x = -margin;
      else if (x < -margin) x = width + margin;
    }

    field.x[index] = x;
    field.y[index] = y;
    field.vx[index] = vx;
    field.vy[index] = vy;
  }
}

/** Cuántas partículas hay vivas en un estado (para pruebas y para el tablero). */
export function countState(field: ParticleField, state: number): number {
  let total = 0;
  for (let index = 0; index < field.capacity; index += 1) {
    if (field.state[index] === state) total += 1;
  }
  return total;
}

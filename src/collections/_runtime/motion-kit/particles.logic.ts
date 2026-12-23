import type { MotionLevel } from '../../_contract/motion-level';

/**
 * Física de las partículas: funciones puras, sin canvas ni DOM.
 * `Particles.tsx` solo las llama en cada cuadro y dibuja el resultado.
 */

export type ParticleVariant = 'petals' | 'fireflies' | 'stars' | 'confetti' | 'bubbles';

export interface Particle {
  x: number;
  y: number;
  /** Velocidad actual, en px por segundo. */
  vx: number;
  vy: number;
  /** Velocidad "de crucero" a la que vuelve después de un empujón. */
  baseVx: number;
  baseVy: number;
  size: number;
  rotation: number;
  /** Radianes por segundo. */
  spin: number;
  /** Desfase propio para que no se muevan todas igual. */
  phase: number;
  alpha: number;
  /** Índice del color dentro de la paleta que recibe el componente. */
  color: number;
  /** Milisegundos de vida que le quedan. `Infinity` para las permanentes. */
  life: number;
}

export interface Bounds {
  width: number;
  height: number;
}

export interface Pointer {
  x: number;
  y: number;
}

export interface VariantConfig {
  /** Partículas por cada 100 000 px² de lienzo. */
  density: number;
  size: [min: number, max: number];
  /** Velocidad vertical de crucero en px/s (positiva = cae, negativa = sube). */
  fall: [min: number, max: number];
  /** Vaivén horizontal en px/s. */
  sway: number;
  /** Giro máximo en rad/s. */
  spin: number;
  /** Parpadeo: 0 = brillo fijo, 1 = se apaga del todo. */
  twinkle: number;
  /** Radio en px dentro del que el puntero empuja. */
  pointerRadius: number;
  /** Fuerza del empujón, en px/s. Negativa = atrae. */
  pointerForce: number;
  /** `true` si es de las "pesadas": en `suave` se reduce más. */
  heavy: boolean;
}

export const PARTICLE_VARIANTS: Record<ParticleVariant, VariantConfig> = {
  petals: {
    density: 9,
    size: [7, 15],
    fall: [28, 70],
    sway: 26,
    spin: 1.6,
    twinkle: 0,
    pointerRadius: 110,
    pointerForce: 240,
    heavy: false,
  },
  fireflies: {
    density: 6,
    size: [1.6, 3.4],
    fall: [-8, 8],
    sway: 18,
    spin: 0,
    twinkle: 0.85,
    pointerRadius: 140,
    pointerForce: 320,
    heavy: true,
  },
  stars: {
    density: 26,
    size: [0.6, 1.8],
    fall: [0, 0],
    sway: 0,
    spin: 0,
    twinkle: 0.7,
    pointerRadius: 90,
    pointerForce: 26,
    heavy: false,
  },
  confetti: {
    density: 12,
    size: [5, 10],
    fall: [70, 160],
    sway: 40,
    spin: 5,
    twinkle: 0,
    pointerRadius: 110,
    pointerForce: 300,
    heavy: true,
  },
  bubbles: {
    density: 7,
    size: [5, 18],
    fall: [-60, -18],
    sway: 14,
    spin: 0,
    twinkle: 0.2,
    pointerRadius: 100,
    pointerForce: 200,
    heavy: false,
  },
};

/** Tope de partículas en móvil y en escritorio. */
export const PARTICLE_LIMIT_MOBILE = 300;
export const PARTICLE_LIMIT_DESKTOP = 600;

export interface BudgetInput {
  variant: ParticleVariant;
  width: number;
  height: number;
  level: MotionLevel;
  mobile: boolean;
  /** Multiplicador de densidad que pide la colección (1 = la de la variante). */
  density?: number;
}

/**
 * Cuántas partículas caben en el presupuesto.
 *
 * - Nunca más de 300 en móvil ni de 600 en escritorio.
 * - `suave`: 50 % (30 % si la variante es pesada).
 * - `minimo`: ninguna.
 */
export function particleBudget({
  variant,
  width,
  height,
  level,
  mobile,
  density = 1,
}: BudgetInput): number {
  if (level === 'minimo' || width <= 0 || height <= 0) return 0;
  const config = PARTICLE_VARIANTS[variant];
  const wanted = ((width * height) / 100_000) * config.density * Math.max(0, density);
  const scaled = level === 'suave' ? wanted * (config.heavy ? 0.3 : 0.5) : wanted;
  const limit = mobile ? PARTICLE_LIMIT_MOBILE : PARTICLE_LIMIT_DESKTOP;
  return Math.max(0, Math.min(limit, Math.round(scaled)));
}

/** Generador de azar con semilla (mulberry32): las pruebas son repetibles. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (random: () => number, [min, max]: [number, number]) =>
  min + (max - min) * random();

/** Una partícula nueva en un punto al azar del lienzo. */
export function createParticle(
  variant: ParticleVariant,
  bounds: Bounds,
  random: () => number,
  colors = 1,
): Particle {
  const config = PARTICLE_VARIANTS[variant];
  const baseVy = between(random, config.fall);
  const baseVx = (random() - 0.5) * config.sway * 0.4;
  return {
    x: random() * bounds.width,
    y: random() * bounds.height,
    vx: baseVx,
    vy: baseVy,
    baseVx,
    baseVy,
    size: between(random, config.size),
    rotation: random() * Math.PI * 2,
    spin: (random() - 0.5) * 2 * config.spin,
    phase: random() * Math.PI * 2,
    alpha: 1,
    color: Math.floor(random() * Math.max(1, colors)) % Math.max(1, colors),
    life: Infinity,
  };
}

/** Partículas de un estallido (confeti al confirmar): salen de un punto y caen. */
export function createBurst(
  origin: Pointer,
  count: number,
  random: () => number,
  colors = 1,
): Particle[] {
  return Array.from({ length: Math.max(0, Math.floor(count)) }, () => {
    const angle = random() * Math.PI * 2;
    const speed = 160 + random() * 360;
    return {
      x: origin.x,
      y: origin.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 220,
      baseVx: 0,
      baseVy: 240,
      size: 5 + random() * 6,
      rotation: random() * Math.PI * 2,
      spin: (random() - 0.5) * 12,
      phase: random() * Math.PI * 2,
      alpha: 1,
      color: Math.floor(random() * Math.max(1, colors)) % Math.max(1, colors),
      life: 1400 + random() * 900,
    };
  });
}

/** Envuelve una coordenada para que lo que sale por un lado entre por el otro. */
export function wrap(value: number, max: number, margin: number): number {
  const span = max + margin * 2;
  if (span <= 0) return value;
  if (value < -margin) return value + span;
  if (value > max + margin) return value - span;
  return value;
}

/**
 * Avanza una partícula un cuadro (la modifica y la devuelve).
 *
 * - El empujón del puntero se suma a la velocidad y se disipa: la partícula
 *   vuelve sola a su velocidad de crucero.
 * - Las permanentes dan la vuelta al salir; las de un estallido pierden vida.
 *
 * @param time Segundos del reloj, para el vaivén y el parpadeo.
 */
export function stepParticle(
  particle: Particle,
  config: VariantConfig,
  deltaMs: number,
  bounds: Bounds,
  pointer: Pointer | null,
  time: number,
): Particle {
  // Un cuadro muy largo (pestaña que vuelve) no debe lanzar todo fuera de pantalla.
  const dt = Math.min(deltaMs, 50) / 1000;

  if (pointer && config.pointerRadius > 0) {
    const dx = particle.x - pointer.x;
    const dy = particle.y - pointer.y;
    const distance = Math.hypot(dx, dy);
    if (distance < config.pointerRadius) {
      const push = (1 - distance / config.pointerRadius) * config.pointerForce;
      const safe = distance || 1;
      particle.vx += (dx / safe) * push * dt * 8;
      particle.vy += (dy / safe) * push * dt * 8;
    }
  }

  // Vuelve a la velocidad de crucero.
  const ease = 1 - Math.exp(-2.4 * dt);
  particle.vx += (particle.baseVx - particle.vx) * ease;
  particle.vy += (particle.baseVy - particle.vy) * ease;

  const sway = Math.sin(time * 0.9 + particle.phase) * config.sway;
  particle.x += (particle.vx + sway) * dt;
  particle.y += particle.vy * dt;
  particle.rotation += particle.spin * dt;

  if (Number.isFinite(particle.life)) {
    particle.life -= deltaMs;
    particle.alpha = Math.max(0, Math.min(1, particle.life / 500));
  } else {
    const margin = particle.size * 2;
    particle.x = wrap(particle.x, bounds.width, margin);
    particle.y = wrap(particle.y, bounds.height, margin);
    particle.alpha =
      config.twinkle > 0
        ? 1 - config.twinkle * (0.5 + 0.5 * Math.sin(time * 1.7 + particle.phase * 3))
        : 1;
  }
  return particle;
}

/** Quita las partículas de estallido que ya murieron. */
export function pruneDead(particles: Particle[]): Particle[] {
  return particles.filter((particle) => particle.life > 0);
}

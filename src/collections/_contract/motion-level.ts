/**
 * Niveles de movimiento de toda la plataforma.
 *
 * - `cine`: todo el movimiento de la colección.
 * - `suave`: sin partículas pesadas ni WebGL, transiciones más cortas.
 * - `minimo`: solo fundidos. Es lo que recibe quien pide movimiento reducido
 *   o apaga las animaciones con el interruptor visible de la pieza.
 */
export const MOTION_LEVELS = ['cine', 'suave', 'minimo'] as const;

export type MotionLevel = (typeof MOTION_LEVELS)[number];

export const DEFAULT_MOTION_LEVEL: MotionLevel = 'cine';

export function isMotionLevel(value: unknown): value is MotionLevel {
  return typeof value === 'string' && (MOTION_LEVELS as readonly string[]).includes(value);
}

/** Posición en la escala: 0 es el más tranquilo. */
const RANK: Record<MotionLevel, number> = { minimo: 0, suave: 1, cine: 2 };

/** El más tranquilo de dos niveles. */
export function calmer(a: MotionLevel, b: MotionLevel): MotionLevel {
  return RANK[a] <= RANK[b] ? a : b;
}

export interface MotionLevelInput {
  /** Lo que eligió el anfitrión en el Estudio (`appearance.motion`). */
  requested?: MotionLevel;
  /** El sistema del invitado pide reducir el movimiento. */
  prefersReducedMotion: boolean;
  /** El invitado apagó las animaciones con el interruptor de la pieza. */
  userDisabled?: boolean;
  /** Ahorro de datos o poca memoria: como mucho `suave`. */
  lite?: boolean;
  /** Niveles que la colección soporta. `minimo` siempre está permitido. */
  supported?: readonly MotionLevel[];
}

/**
 * Nivel con el que se pinta una pieza. El invitado siempre manda sobre el
 * anfitrión: movimiento reducido o interruptor apagado dan `minimo`.
 */
export function resolveMotionLevel(input: MotionLevelInput): MotionLevel {
  if (input.prefersReducedMotion || input.userDisabled) return 'minimo';
  let level = input.requested ?? DEFAULT_MOTION_LEVEL;
  if (input.lite) level = calmer(level, 'suave');
  const supported = input.supported;
  if (supported && !supported.includes(level)) {
    // Baja al nivel soportado más cercano; `minimo` siempre existe.
    level = level === 'cine' && supported.includes('suave') ? 'suave' : 'minimo';
  }
  return level;
}

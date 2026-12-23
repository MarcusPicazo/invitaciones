/**
 * Niveles de movimiento de toda la plataforma.
 *
 * - `cine`: todo (partículas, escenas con scrub, WebGL si la colección lo declara).
 * - `suave`: sin partículas pesadas, transiciones más cortas, sin WebGL.
 * - `minimo`: solo fundidos. `prefers-reduced-motion` y el interruptor
 *   "Animaciones OFF" siempre terminan aquí.
 *
 * Este archivo es puro (sin DOM): lo usan las piezas, el Estudio y las pruebas.
 */
export const MOTION_LEVELS = ['cine', 'suave', 'minimo'] as const;

export type MotionLevel = (typeof MOTION_LEVELS)[number];

export function isMotionLevel(value: unknown): value is MotionLevel {
  return typeof value === 'string' && (MOTION_LEVELS as readonly string[]).includes(value);
}

/** Orden de intensidad: un número mayor es más movimiento. */
const RANK: Record<MotionLevel, number> = { minimo: 0, suave: 1, cine: 2 };

/** El más tranquilo de dos niveles. */
export function calmer(a: MotionLevel, b: MotionLevel): MotionLevel {
  return RANK[a] <= RANK[b] ? a : b;
}

export interface LevelInput {
  /** Lo que eligió el anfitrión en el Estudio. */
  requested?: MotionLevel;
  /** Niveles que la colección soporta. `minimo` siempre se soporta. */
  supported?: readonly MotionLevel[];
  /** El sistema del invitado pide menos movimiento. */
  prefersReduced?: boolean;
  /** El invitado apagó las animaciones con el interruptor visible. */
  userOff?: boolean;
  /** Dispositivo modesto o con ahorro de datos: como mucho `suave`. */
  lowPower?: boolean;
}

/**
 * Nivel con el que se pinta la pieza. Gana siempre lo que pide el invitado
 * (sistema o interruptor), luego el dispositivo, luego el anfitrión.
 */
export function resolveLevel({
  requested = 'cine',
  supported = MOTION_LEVELS,
  prefersReduced = false,
  userOff = false,
  lowPower = false,
}: LevelInput): MotionLevel {
  if (prefersReduced || userOff) return 'minimo';
  // Un dispositivo modesto baja a `suave` solo si la colección tiene ese nivel:
  // nunca se le quita todo el movimiento a alguien que no lo pidió.
  let level = lowPower && supported.includes('suave') ? calmer(requested, 'suave') : requested;
  // Si la colección no soporta el nivel, baja al siguiente más tranquilo que sí.
  while (level !== 'minimo' && !supported.includes(level)) {
    level = level === 'cine' ? 'suave' : 'minimo';
  }
  return level;
}

export interface HardwareHints {
  deviceMemory?: number;
  hardwareConcurrency?: number;
  saveData?: boolean;
  effectiveType?: string;
}

/** `true` si conviene bajar a `suave` aunque nadie lo haya pedido. */
export function isLowPower(hints: HardwareHints): boolean {
  if (hints.saveData) return true;
  if (hints.effectiveType && /(^|-)[23]g$/.test(hints.effectiveType)) return true;
  if (typeof hints.deviceMemory === 'number' && hints.deviceMemory <= 4) return true;
  if (typeof hints.hardwareConcurrency === 'number' && hints.hardwareConcurrency <= 4) return true;
  return false;
}

/** Tope de `devicePixelRatio` para lienzos: 2 en `cine`, 1.5 en `suave`, 1 en `minimo`. */
export function dprCap(level: MotionLevel, devicePixelRatio = 1): number {
  const cap = level === 'cine' ? 2 : level === 'suave' ? 1.5 : 1;
  return Math.max(1, Math.min(cap, devicePixelRatio));
}

/** Partículas máximas en pantalla según nivel y tamaño de pantalla. */
export const PARTICLE_BUDGET = { mobile: 300, desktop: 600 } as const;

/**
 * Cuántas partículas se pintan de las que pide la colección.
 * `cine`: hasta el presupuesto; `suave`: un tercio; `minimo`: ninguna.
 */
export function particleCount(level: MotionLevel, wanted: number, isMobile: boolean): number {
  if (level === 'minimo' || wanted <= 0) return 0;
  const budget = isMobile ? PARTICLE_BUDGET.mobile : PARTICLE_BUDGET.desktop;
  const capped = Math.min(Math.floor(wanted), budget);
  return level === 'suave' ? Math.max(1, Math.round(capped / 3)) : capped;
}

/** Qué efectos permite cada nivel. Los módulos consultan esto en lugar de comparar cadenas. */
export const allows = {
  /** Cualquier cosa que no sea un fundido. */
  movement: (level: MotionLevel) => level !== 'minimo',
  /** Escenas fijadas con scrub, parallax de profundidad, giroscopio. */
  depth: (level: MotionLevel) => level === 'cine',
  /** Lienzos con partículas. En `suave` se permiten, con menos puntos. */
  particles: (level: MotionLevel) => level !== 'minimo',
  /** WebGL: solo en `cine` y solo si la colección lo declara. */
  webgl: (level: MotionLevel) => level === 'cine',
  /** Scroll suave (Lenis) y anclas. */
  smoothScroll: (level: MotionLevel) => level === 'cine',
  /** Cursor propio, botones magnéticos, estelas. */
  pointerFx: (level: MotionLevel) => level === 'cine',
} as const;

/**
 * Lógica de `ImageTrail`, sin DOM: cuándo toca soltar la siguiente foto y cuál.
 */

/** Fotos en pantalla a la vez: los `<img>` se reciclan, nunca se crean más. */
export const TRAIL_POOL = 12;

export interface TrailState {
  /** Último punto donde apareció una foto. */
  x: number;
  y: number;
  /** `false` hasta el primer movimiento dentro de la zona (o tras salir de ella). */
  started: boolean;
  /** Siguiente foto de la lista. */
  image: number;
  /** Siguiente `<img>` del pool. */
  slot: number;
  /** Fotos soltadas en total: da el orden de apilado. */
  spawned: number;
}

export function createTrail(): TrailState {
  return { x: 0, y: 0, started: false, image: 0, slot: 0, spawned: 0 };
}

/**
 * Avisa si el puntero ya recorrió `threshold` píxeles desde la última foto. El
 * primer movimiento dentro de la zona siempre suelta una.
 */
export function shouldSpawn(state: TrailState, x: number, y: number, threshold: number): boolean {
  if (!state.started) return true;
  return Math.hypot(x - state.x, y - state.y) >= Math.max(1, threshold);
}

export interface TrailSpawn {
  image: number;
  slot: number;
  /** Orden de apilado (la más nueva encima). */
  order: number;
  /** Giro en grados, distinto en cada foto pero siempre el mismo para el mismo orden. */
  tilt: number;
}

/** Registra una foto soltada en `(x, y)` y dice qué foto y qué `<img>` usar. */
export function spawn(
  state: TrailState,
  x: number,
  y: number,
  imageCount: number,
  pool = TRAIL_POOL,
): TrailSpawn {
  const result: TrailSpawn = {
    image: state.image,
    slot: state.slot,
    order: state.spawned + 1,
    tilt: trailTilt(state.spawned),
  };
  state.x = x;
  state.y = y;
  state.started = true;
  state.image = (state.image + 1) % Math.max(1, imageCount);
  state.slot = (state.slot + 1) % Math.max(1, pool);
  state.spawned += 1;
  return result;
}

/** Giro de la foto número `index`: entre −9° y 9°, sin azar (se repite igual en cada visita). */
export function trailTilt(index: number): number {
  const wave = Math.sin(index * 12.9898) * 43758.5453;
  return Math.round(((wave - Math.floor(wave)) * 18 - 9) * 10) / 10;
}

import { clamp } from './easings';

/**
 * Cuentas de `Persistent`: estado de cada capítulo, zona segura y qué capítulo
 * manda cuando hay varios (o ninguno) cruzando la línea de lectura.
 */

/** Estado del elemento en un capítulo. Lo que falta se hereda del estado base. */
export interface PersistentState {
  /** Centro del elemento, en % del ancho de la pantalla (0 = izquierda). */
  x?: number;
  /** Centro del elemento, en % del alto de la pantalla (0 = arriba). */
  y?: number;
  scale?: number;
  /** Giro en grados. */
  rotate?: number;
  opacity?: number;
  /** Color (`color` y `currentColor` del dibujo). */
  color?: string;
  /** Forma: un `clip-path` (entre formas compatibles, el navegador interpola). */
  clip?: string;
}

export type ResolvedState = Required<Omit<PersistentState, 'color' | 'clip'>> &
  Pick<PersistentState, 'color' | 'clip'>;

export const BASE_STATE: ResolvedState = { x: 50, y: 50, scale: 1, rotate: 0, opacity: 1 };

/** Márgenes de la zona segura, en % de la pantalla. */
export interface SafeArea {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Por defecto deja libre arriba (interruptor, sonido) y más abajo (botones, barra del navegador). */
export const DEFAULT_SAFE: SafeArea = { top: 9, right: 8, bottom: 14, left: 8 };

export function safeArea(wanted: Partial<SafeArea> | undefined): SafeArea {
  const area = { ...DEFAULT_SAFE, ...wanted };
  return {
    top: clamp(area.top, 0, 45),
    right: clamp(area.right, 0, 45),
    bottom: clamp(area.bottom, 0, 45),
    left: clamp(area.left, 0, 45),
  };
}

const finite = (value: number | undefined, fallback: number) =>
  Number.isFinite(value) ? (value as number) : fallback;

/**
 * Estado completo de un capítulo: el declarado sobre el estado base, con el
 * centro dentro de la zona segura y los valores acotados.
 */
export function resolveState(
  state: PersistentState | undefined,
  safe: SafeArea = DEFAULT_SAFE,
  base: ResolvedState = BASE_STATE,
): ResolvedState {
  const merged = { ...base, ...state };
  return {
    x: clamp(finite(merged.x, base.x), safe.left, 100 - safe.right),
    y: clamp(finite(merged.y, base.y), safe.top, 100 - safe.bottom),
    scale: clamp(finite(merged.scale, base.scale), 0, 12),
    rotate: finite(merged.rotate, base.rotate),
    opacity: clamp(finite(merged.opacity, base.opacity)),
    color: merged.color,
    clip: merged.clip,
  };
}

/** Variables CSS que mueven el elemento (ver `Persistent.css`). */
export function stateVars(state: ResolvedState): Record<string, string | number> {
  const vars: Record<string, string | number> = {
    '--mk-ps-x': state.x,
    '--mk-ps-y': state.y,
    '--mk-ps-scale': state.scale,
    '--mk-ps-rotate': state.rotate,
    '--mk-ps-opacity': state.opacity,
  };
  if (state.color) vars['--mk-ps-color'] = state.color;
  if (state.clip) vars['--mk-ps-clip'] = state.clip;
  return vars;
}

/**
 * Capítulo activo. `order` son los capítulos en el orden de la página y
 * `crossing` los que ahora cruzan la línea de lectura (el centro de la
 * pantalla). Si cruzan varios, manda el último (el que está entrando); si no
 * cruza ninguno (un hueco, una transición), sigue el que estaba.
 */
export function pickChapter(
  order: readonly string[],
  crossing: ReadonlySet<string>,
  current: string | undefined,
): string | undefined {
  for (let index = order.length - 1; index >= 0; index -= 1) {
    const name = order[index];
    if (name !== undefined && crossing.has(name)) return name;
  }
  return current;
}

/** Nombre del estado que toca: el del capítulo si está declarado; si no, el que ya estaba. */
export function stateFor(
  states: Readonly<Record<string, PersistentState>>,
  chapter: string | undefined,
  fallback: string | undefined,
): string | undefined {
  if (chapter !== undefined && chapter in states) return chapter;
  if (fallback !== undefined && fallback in states) return fallback;
  return Object.keys(states)[0];
}

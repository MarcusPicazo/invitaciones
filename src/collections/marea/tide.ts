import type { CurtainMask } from '../_runtime/motion-kit/Curtain';
import { clamp, lerp, progressIn } from '../_runtime/motion-kit/easings';

/**
 * La marea de la colección, como cuentas puras (sin DOM): la luz según la hora
 * del evento, el vaivén de la ola, el borde de agua de las cortinas y de los
 * cantos, el cielo de la panorámica y las huellas en la arena. Lo usan el
 * lienzo (`Sea.tsx`), las piezas y las pruebas.
 */

const round = (value: number, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

// ── Luz según la hora del evento ────────────────────────────────────────────

export type LightPhase = 'dawn' | 'day' | 'golden' | 'night';

export interface Light {
  phase: LightPhase;
  /** Dónde está el sol (o la luna), de 0 a 1 desde la esquina superior izquierda. */
  x: number;
  y: number;
  /** Qué tan dorada es la luz: 0 (blanca de mediodía) a 1 (hora dorada). */
  warmth: number;
}

const SUNRISE = 6;
const SUNSET = 19.5;

/**
 * La luz de la pieza para la hora local del evento (`"HH:mm"`). El sol sale por
 * la izquierda, pasa alto a mediodía y cae dorado por la derecha; de noche
 * queda la luna, alta y fría.
 */
export function lightFor(clock: string): Light {
  const [hours = '12', minutes = '0'] = clock.split(':');
  const hour = clamp(Number(hours) + Number(minutes) / 60 || 0, 0, 24);
  if (hour < SUNRISE || hour >= SUNSET) {
    return { phase: 'night', x: 0.76, y: 0.2, warmth: 0.18 };
  }
  const day = (hour - SUNRISE) / (SUNSET - SUNRISE);
  const height = Math.sin(day * Math.PI);
  const warmth = round(clamp(1 - height * 0.86), 3);
  return {
    phase: warmth < 0.45 ? 'day' : day < 0.5 ? 'dawn' : 'golden',
    x: round(0.14 + day * 0.72, 3),
    y: round(0.66 - height * 0.5, 3),
    warmth,
  };
}

/** La luz como variables CSS para la raíz de la pieza. */
export function lightVars(light: Light): Record<string, string> {
  return {
    '--mr-sun-x': `${round(light.x * 100, 1)}%`,
    '--mr-sun-y': `${round(light.y * 100, 1)}%`,
    '--mr-warm': `${Math.round(light.warmth * 100)}%`,
  };
}

// ── El vaivén ───────────────────────────────────────────────────────────────

/** Tramo del ciclo en el que la ola sube, y hasta dónde dura la bajada. */
const RISE_END = 0.3;
const FALL_END = 0.86;

/**
 * Cuánto ha subido la ola (0 a 1) en el segundo `seconds` de un ciclo de
 * `period` segundos: sube rápido, se detiene un instante, baja despacio y
 * descansa antes de volver.
 */
export function swash(seconds: number, period: number): number {
  if (!(period > 0)) return 0;
  const time = (((seconds % period) + period) % period) / period;
  if (time < RISE_END) return 1 - (1 - time / RISE_END) ** 3;
  if (time < FALL_END) return 0.5 + 0.5 * Math.cos(progressIn(time, RISE_END, FALL_END) * Math.PI);
  return 0;
}

/** Segundo del ciclo en el que la ola está arriba del todo. */
export const crestSecond = (period: number) => period * RISE_END;

/** Ondulación del borde del agua (-1 a 1) en el punto `x` (0 a 1 del ancho). */
export function ripple(x: number, seconds: number, seed = 0): number {
  return (
    0.58 * Math.sin(x * 5.3 + seconds * 0.9 + seed * 1.7) +
    0.3 * Math.sin(x * 11.9 - seconds * 1.4 + seed * 4.1) +
    0.12 * Math.sin(x * 23 + seconds * 2.3 + seed)
  );
}

// ── Bordes de agua ──────────────────────────────────────────────────────────

/** Muestras del borde de la cortina a lo ancho. */
const EDGE_SAMPLES = 40;

/** Puntos `x% y%` de un borde de agua a la altura `level` (0 abajo, 1 cubre todo). */
export function tideEdge(level: number, phase: number, depth = 9): string[] {
  const base = 100 + depth - clamp(level) * (100 + 2 * depth);
  return Array.from({ length: EDGE_SAMPLES + 1 }, (_, index) => {
    const x = index / EDGE_SAMPLES;
    return `${round(x * 100)}% ${round(base + swell(x, phase) * depth)}%`;
  });
}

/**
 * Máscara de la cortina (`Curtain variant="mask"`): el barrido de ola. El agua
 * sube desde abajo con el borde ondulando y, al destapar, se retira por donde
 * vino, como una ola de verdad.
 */
export const tideMask: CurtainMask = (progress, stage) => {
  const level = stage === 'cover' ? progress : 1 - progress;
  // El borde ondula mientras avanza: la fase corre con el avance.
  const phase = stage === 'cover' ? progress * 3 : 3 + progress * 3;
  return `polygon(${tideEdge(level, phase).join(', ')}, 100% 120%, 0% 120%)`;
};

/** Oleaje largo y suave (-1 a 1) de un canto quieto: dos ondas amplias, sin rizos. */
const swell = (x: number, seed: number) =>
  0.64 * Math.sin(x * Math.PI * 2 * 1.4 + seed * 2.1) +
  0.36 * Math.sin(x * Math.PI * 2 * 2.7 - seed * 1.3 + 0.8);

/**
 * Trazo de un canto de agua quieto, para un lienzo de `width` × `height`: el
 * borde ondula arriba y el resto se rellena hasta abajo.
 */
export function wavePath(width: number, height: number, seed = 0, steps = 60): string {
  const amplitude = height * 0.36;
  const points = Array.from({ length: steps + 1 }, (_, index) => {
    const x = index / steps;
    return `${round(x * width, 1)} ${round(height * 0.44 + swell(x, seed) * amplitude, 1)}`;
  });
  return `M0 ${height}L${points.join('L')}L${width} ${height}Z`;
}

// ── Apertura: la marea sube, cubre y baja ───────────────────────────────────

const smooth = (t: number) => t * t * (3 - 2 * t);

export interface TideOpening {
  /** Posición vertical de cada capa de agua, en % de la pantalla (0 cubre todo, 100 se fue). */
  layers: [number, number, number];
  /** Opacidad del fondo de la llegada: se apaga cuando el agua ya lo tapó. */
  backdrop: number;
}

/**
 * La apertura para un avance de 0 a 1. Las tres capas de agua esperan abajo
 * (`rest`, en %), suben hasta cubrir la pantalla y se retiran una tras otra:
 * la del fondo primero y la lámina de espuma al final.
 */
export function tideOpening(progress: number, rest = 80): TideOpening {
  const p = clamp(progress);
  const layer = (lead: number, lag: number, below: number) => {
    const up = smooth(progressIn(p, lead, 0.3 + lead));
    const down = smooth(progressIn(p, 0.38 + lag, 0.9 + lag));
    return round(lerp(lerp(rest + below, -16, up), 104 + below, down), 2);
  };
  return {
    // En reposo se escalonan: la lámina de enfrente asoma más arriba que el agua profunda.
    layers: [layer(0.04, 0, 6), layer(0.02, 0.04, 3), layer(0, 0.09, 0)],
    backdrop: p >= 0.36 ? 0 : 1,
  };
}

// ── Panorámica: del día a la noche ──────────────────────────────────────────

export interface Sky {
  /** Cuánto se ha recorrido la panorámica (0 a 1). */
  pan: number;
  /** Opacidad del atardecer y de la noche. */
  sunset: number;
  night: number;
  /** Caída del sol, de 0 (alto) a 1 (ya se metió). */
  sun: number;
}

/** El cielo de la panorámica para un avance de scroll de 0 a 1. */
export function skyAt(progress: number): Sky {
  const p = clamp(progress);
  return {
    pan: round(p, 4),
    sunset: round(progressIn(p, 0.18, 0.56) * (1 - progressIn(p, 0.72, 0.98)), 3),
    night: round(smooth(progressIn(p, 0.6, 0.96)), 3),
    sun: round(smooth(progressIn(p, 0.08, 0.74)), 3),
  };
}

// ── Huellas ─────────────────────────────────────────────────────────────────

export interface Print {
  x: number;
  y: number;
  /** Hacia dónde apunta el pie, en radianes. */
  angle: number;
  /** Pie izquierdo (-1) o derecho (1). */
  side: -1 | 1;
  /** Segundo en que la ola la alcanzó; `0` mientras sigue seca. */
  washed: number;
}

/** Distancia entre huellas y separación de cada pie respecto a la línea del dedo, en px. */
export const STRIDE = 30;
const GAIT = 7;

/**
 * La siguiente huella al mover el dedo a `(x, y)`, o `null` si todavía no se
 * ha avanzado un paso desde la última. Los pies se alternan a los lados del
 * camino y apuntan hacia donde va el dedo.
 */
export function nextPrint(last: Print | undefined, x: number, y: number): Print | null {
  if (!last) return { x, y, angle: -Math.PI / 2, side: 1, washed: 0 };
  const dx = x - last.x;
  const dy = y - last.y;
  const distance = Math.hypot(dx, dy);
  if (distance < STRIDE) return null;
  const angle = Math.atan2(dy, dx);
  const side = last.side === 1 ? -1 : 1;
  return {
    x: round(x + Math.cos(angle + Math.PI / 2) * GAIT * side, 1),
    y: round(y + Math.sin(angle + Math.PI / 2) * GAIT * side, 1),
    angle,
    side,
    washed: 0,
  };
}

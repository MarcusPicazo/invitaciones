/**
 * Lógica pura de Promoción: la física del birrete que se lanza con el dedo y
 * la cuenta de años de la apertura. Sin DOM: se prueba en `toss.logic.test.ts`.
 *
 * Unidades: píxeles del escenario (la portada), segundos y radianes. El eje Y
 * crece hacia abajo, como en la pantalla.
 */

/** Gravedad del escenario, en px/s². Alta: el vuelo dura poco más de un segundo. */
export const GRAVITY = 2400;
/** Margen para rebotar en los lados sin salirse de la pantalla. */
const WALL = 36;
/** Qué tan rápido vuelve el birrete a su lugar al caer (1/s). */
const SETTLE = 9;

export interface Stage {
  width: number;
  height: number;
  /** Centro del birrete en reposo. */
  restX: number;
  restY: number;
}

export interface Cap {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Giro en el plano de la pantalla. */
  angle: number;
  spin: number;
  /** Voltereta: el birrete se ve de canto cuando `cos(flip)` pasa por cero. */
  flip: number;
  flipSpeed: number;
  phase: 'rest' | 'held' | 'air' | 'settle';
  /** Ya pasó por el punto más alto de este vuelo. */
  apexed: boolean;
}

export type CapEvent = 'apex' | 'land' | null;

export const restCap = (stage: Stage): Cap => ({
  x: stage.restX,
  y: stage.restY,
  vx: 0,
  vy: 0,
  angle: 0,
  spin: 0,
  flip: 0,
  flipSpeed: 0,
  phase: 'rest',
  apexed: false,
});

export interface Velocity {
  vx: number;
  vy: number;
}

export interface Sample {
  x: number;
  y: number;
  /** Milisegundos. */
  t: number;
}

/** Ventana de muestras del dedo que cuenta para el impulso. */
const FLICK_WINDOW_MS = 110;

/** Velocidad del dedo al soltar (px/s), con las muestras de los últimos instantes. */
export function releaseVelocity(samples: readonly Sample[]): Velocity {
  const last = samples.at(-1);
  if (!last) return { vx: 0, vy: 0 };
  const first = samples.find((sample) => last.t - sample.t <= FLICK_WINDOW_MS) ?? last;
  const seconds = (last.t - first.t) / 1000;
  if (seconds < 0.012) return { vx: 0, vy: 0 };
  return { vx: (last.x - first.x) / seconds, vy: (last.y - first.y) / seconds };
}

/** Velocidad hacia arriba que hace subir `rise` píxeles. */
const speedFor = (rise: number) => Math.sqrt(2 * GRAVITY * Math.max(0, rise));

/**
 * Ajusta el impulso para que el lanzamiento siempre se vea: sube al menos un
 * tercio del escenario (aunque el dedo apenas se mueva o empuje hacia abajo) y
 * nunca tanto como para perderse por arriba.
 */
export function clampLaunch(velocity: Velocity, from: { y: number }, stage: Stage): Velocity {
  const least = speedFor(stage.height * 0.34);
  const most = speedFor(Math.max(stage.height * 0.4, from.y - stage.height * 0.06));
  const up = Math.min(most, Math.max(least, -velocity.vy));
  const side = stage.width * 1.1;
  return { vx: Math.max(-side, Math.min(side, velocity.vx)), vy: -up };
}

/** Lanzamiento de un toque (o del teclado): alto, con un poco de deriva. */
export function autoLaunch(stage: Stage, random: () => number = Math.random): Velocity {
  const rise = stage.restY - stage.height * (0.14 + random() * 0.1);
  return clampLaunch(
    { vx: (random() * 2 - 1) * stage.width * 0.22, vy: -speedFor(rise) },
    { y: stage.restY },
    stage,
  );
}

/** Suelta el birrete con un impulso: empieza a volar y a girar. */
export function launch(cap: Cap, velocity: Velocity, stage: Stage): void {
  const { vx, vy } = clampLaunch(velocity, cap, stage);
  cap.vx = vx;
  cap.vy = vy;
  // Gira hacia donde va; si sube derecho, hacia un lado fijo.
  const direction = Math.abs(vx) > 40 ? Math.sign(vx) : 1;
  cap.spin = direction * (3.2 + Math.min(4, Math.abs(vx) / 220));
  cap.flipSpeed = 5.5 + Math.min(4, -vy / 520);
  cap.phase = 'air';
  cap.apexed = false;
}

/** Lleva un ángulo al intervalo (-π, π]. */
const wrap = (angle: number) => {
  const turn = Math.PI * 2;
  const wrapped = ((angle % turn) + turn) % turn;
  return wrapped > Math.PI ? wrapped - turn : wrapped;
};

/**
 * Avanza la física un cuadro. Devuelve `'apex'` una sola vez por vuelo (el
 * punto más alto: ahí sale el confeti) y `'land'` cuando vuelve a su lugar.
 */
export function stepCap(cap: Cap, deltaSeconds: number, stage: Stage): CapEvent {
  const dt = Math.min(deltaSeconds, 0.05);
  if (cap.phase === 'air') {
    cap.vy += GRAVITY * dt;
    cap.x += cap.vx * dt;
    cap.y += cap.vy * dt;
    cap.angle += cap.spin * dt;
    cap.flip += cap.flipSpeed * dt;
    if (cap.x < WALL || cap.x > stage.width - WALL) {
      cap.x = Math.max(WALL, Math.min(stage.width - WALL, cap.x));
      cap.vx *= -0.55;
      cap.spin *= -0.7;
    }
    if (cap.vy > 0 && cap.y >= stage.restY) {
      cap.phase = 'settle';
      cap.y = stage.restY;
      cap.angle = wrap(cap.angle);
      cap.flip = wrap(cap.flip);
      cap.vx = 0;
      cap.vy = 0;
      return null;
    }
    if (cap.vy >= 0 && !cap.apexed) {
      cap.apexed = true;
      return 'apex';
    }
    return null;
  }
  if (cap.phase === 'settle') {
    const pull = Math.min(1, SETTLE * dt);
    cap.x += (stage.restX - cap.x) * pull;
    cap.y += (stage.restY - cap.y) * pull;
    cap.angle -= cap.angle * pull;
    cap.flip -= cap.flip * pull;
    if (Math.abs(stage.restX - cap.x) < 0.6 && Math.abs(cap.angle) < 0.02) {
      Object.assign(cap, restCap(stage));
      return 'land';
    }
  }
  return null;
}

/** Mientras se arrastra, el birrete sigue al dedo y se ladea hacia donde va. */
export function dragCap(cap: Cap, x: number, y: number, stage: Stage): void {
  const dx = x - cap.x;
  cap.x = Math.max(WALL, Math.min(stage.width - WALL, x));
  cap.y = Math.max(WALL, Math.min(stage.height - WALL, y));
  cap.angle += (Math.max(-0.5, Math.min(0.5, dx * 0.02)) - cap.angle) * 0.3;
  cap.phase = 'held';
}

/** Escala vertical de la voltereta: nunca del todo de canto, para que siempre se vea. */
export function flipScale(flip: number): number {
  const cosine = Math.cos(flip);
  return (cosine < 0 ? -1 : 1) * Math.max(0.28, Math.abs(cosine));
}

// ── La cuenta de años de la apertura ────────────────────────────────────────

/** Años de carrera que se suponen si el anfitrión no dijo cuándo empezó. */
const DEFAULT_SPAN = 4;
/** La cuenta nunca recorre más de estos años (se vería como un borrón). */
const MAX_SPAN = 12;

interface YearSource {
  date: string;
  graduation?: { classYear?: number | undefined; startYear?: number | undefined } | undefined;
}

/** Generación: el año que dijo el anfitrión o, si falta, el de la fecha del evento. */
export function classYearOf(data: YearSource): number {
  return data.graduation?.classYear ?? Number(data.date.slice(0, 4));
}

/** Año desde el que cuenta la apertura. */
export function startYearOf(data: YearSource): number {
  const end = classYearOf(data);
  const start = data.graduation?.startYear;
  if (start === undefined || start >= end) return end - DEFAULT_SPAN;
  return Math.max(start, end - MAX_SPAN);
}

/**
 * Año que se ve en la apertura según su avance (0–1). Arranca despacio, corre
 * y se detiene en el año de la graduación durante el último tramo.
 */
export function yearAt(progress: number, from: number, to: number): number {
  const p = Math.max(0, Math.min(1, progress / 0.72));
  // Entra y sale suave (cúbica): los primeros y los últimos años se leen.
  const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  return Math.round(from + (to - from) * eased);
}

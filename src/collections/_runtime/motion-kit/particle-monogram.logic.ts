import type { MotionLevel } from '../../_contract/motion-level';

/**
 * "Monograma de partículas": puntos que se juntan para formar un texto o un
 * dibujo. Aquí vive lo puro: de dónde salen los puntos de destino y cómo se
 * mueve cada partícula hacia el suyo.
 */

/** Tope de puntos en móvil (escritorio admite el doble). */
export const MONOGRAM_LIMIT_MOBILE = 3000;

/** Cuántos puntos puede tener el monograma según el nivel y el aparato. */
export function monogramBudget(level: MotionLevel, mobile: boolean): number {
  if (level === 'minimo') return 0;
  const limit = mobile ? MONOGRAM_LIMIT_MOBILE : MONOGRAM_LIMIT_MOBILE * 2;
  return level === 'suave' ? Math.round(limit * 0.4) : limit;
}

/**
 * Elige los puntos de destino a partir de una imagen rasterizada (los píxeles
 * opacos del texto o del SVG pintado en un lienzo fuera de pantalla).
 *
 * Recorre la imagen con el paso más fino que no rebase `maxPoints`, así el
 * dibujo queda parejo sin importar su tamaño.
 *
 * @param data Píxeles RGBA (`ImageData.data`).
 * @returns Coordenadas `[x0, y0, x1, y1, …]` en píxeles de la imagen.
 */
export function sampleTargets(
  data: ArrayLike<number>,
  width: number,
  height: number,
  maxPoints: number,
  threshold = 128,
): Float32Array {
  if (maxPoints <= 0 || width <= 0 || height <= 0) return new Float32Array(0);
  const opaque = (x: number, y: number) => (data[(y * width + x) * 4 + 3] ?? 0) >= threshold;

  const collect = (stride: number): number[] => {
    const points: number[] = [];
    for (let y = 0; y < height; y += stride) {
      for (let x = 0; x < width; x += stride) {
        if (opaque(x, y)) points.push(x, y);
      }
    }
    return points;
  };

  let total = 0;
  for (let index = 3; index < width * height * 4; index += 4) {
    if ((data[index] ?? 0) >= threshold) total += 1;
  }
  if (total === 0) return new Float32Array(0);

  let stride = Math.max(1, Math.floor(Math.sqrt(total / maxPoints)));
  let points = collect(stride);
  while (points.length / 2 > maxPoints) {
    stride += 1;
    points = collect(stride);
  }
  return Float32Array.from(points);
}

export interface Swarm {
  /** Número de partículas. */
  count: number;
  /** Posiciones y velocidades `[x0, y0, x1, y1, …]`. */
  position: Float32Array;
  velocity: Float32Array;
  /** Dónde descansa cada una cuando el monograma está formado. */
  target: Float32Array;
  /** Dónde descansa cuando está disperso. */
  scatter: Float32Array;
}

/** Crea el enjambre: cada partícula empieza dispersa por el lienzo. */
export function createSwarm(
  targets: Float32Array,
  bounds: { width: number; height: number },
  random: () => number,
): Swarm {
  const count = targets.length / 2;
  const scatter = new Float32Array(targets.length);
  for (let index = 0; index < count; index += 1) {
    scatter[index * 2] = random() * bounds.width;
    scatter[index * 2 + 1] = random() * bounds.height;
  }
  return {
    count,
    position: Float32Array.from(scatter),
    velocity: new Float32Array(targets.length),
    target: targets,
    scatter,
  };
}

export interface SwarmForces {
  /** `true`: van a formar el dibujo. `false`: vuelven a dispersarse. */
  formed: boolean;
  /** Rigidez del resorte que las lleva a su lugar. */
  stiffness?: number;
  /** Fricción (0..1 por segundo aproximado). */
  damping?: number;
  /** Dedo o cursor: las partículas cercanas se apartan. */
  pointer?: { x: number; y: number } | null;
  pointerRadius?: number;
  pointerForce?: number;
}

/**
 * Avanza el enjambre un cuadro (resorte amortiguado hacia el destino).
 * Devuelve la velocidad más alta: cuando es casi 0, el dibujo ya está quieto y
 * no hace falta volver a pintar.
 */
export function stepSwarm(swarm: Swarm, deltaMs: number, forces: SwarmForces): number {
  const dt = Math.min(deltaMs, 50) / 1000;
  const stiffness = forces.stiffness ?? 28;
  const damping = Math.exp(-(forces.damping ?? 5.5) * dt);
  const radius = forces.pointerRadius ?? 70;
  const force = forces.pointerForce ?? 900;
  const goal = forces.formed ? swarm.target : swarm.scatter;
  const { position, velocity } = swarm;
  let fastest = 0;

  for (let index = 0; index < swarm.count; index += 1) {
    const ix = index * 2;
    const iy = ix + 1;
    let vx = (velocity[ix] ?? 0) + ((goal[ix] ?? 0) - (position[ix] ?? 0)) * stiffness * dt;
    let vy = (velocity[iy] ?? 0) + ((goal[iy] ?? 0) - (position[iy] ?? 0)) * stiffness * dt;

    if (forces.pointer) {
      const dx = (position[ix] ?? 0) - forces.pointer.x;
      const dy = (position[iy] ?? 0) - forces.pointer.y;
      const distance = Math.hypot(dx, dy);
      if (distance < radius) {
        const push = (1 - distance / radius) * force * dt;
        const safe = distance || 1;
        vx += (dx / safe) * push;
        vy += (dy / safe) * push;
      }
    }

    vx *= damping;
    vy *= damping;
    velocity[ix] = vx;
    velocity[iy] = vy;
    position[ix] = (position[ix] ?? 0) + vx * dt;
    position[iy] = (position[iy] ?? 0) + vy * dt;
    const speed = Math.hypot(vx, vy);
    if (speed > fastest) fastest = speed;
  }
  return fastest;
}

/** Brillo de una partícula según su velocidad (px/s): las rápidas brillan más. */
export function speedAlpha(speed: number, rest = 0.55): number {
  return Math.min(1, rest + speed / 260);
}

/** Escala y desplazamiento para encajar una caja dentro de otra, centrada. */
export function fitBox(
  content: { width: number; height: number },
  frame: { width: number; height: number },
  padding = 0.08,
): { scale: number; x: number; y: number } {
  if (content.width <= 0 || content.height <= 0) return { scale: 1, x: 0, y: 0 };
  const room = 1 - padding * 2;
  const scale = Math.min(
    (frame.width * room) / content.width,
    (frame.height * room) / content.height,
  );
  return {
    scale,
    x: (frame.width - content.width * scale) / 2,
    y: (frame.height - content.height * scale) / 2,
  };
}

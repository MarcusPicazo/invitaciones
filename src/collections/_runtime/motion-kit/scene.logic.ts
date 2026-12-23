import type { MotionLevel } from '../../_contract/motion-level';

import { clamp } from './easings';

export interface SceneOptions {
  /** Píxeles que recorre la capa más cercana (profundidad 1) de un extremo al otro. */
  travel: number;
  /** Cuánto crece la capa más cercana al final: 0.3 = 30 % ("la cámara avanza"). */
  dolly: number;
}

export interface LayerTransform {
  /** Desplazamiento vertical en px. */
  y: number;
  scale: number;
}

/**
 * Transformación de una capa según su profundidad y el avance de la escena.
 *
 * `depth` 0 es el fondo (no se mueve) y 1 el primer plano (se mueve lo máximo).
 * A la mitad del avance todas las capas están en su sitio: el parallax se
 * reparte antes y después.
 */
export function layerTransform(
  depth: number,
  progress: number,
  { travel, dolly }: SceneOptions,
): LayerTransform {
  const p = clamp(progress);
  const d = clamp(depth);
  return {
    y: Math.round((0.5 - p) * travel * d * 100) / 100,
    scale: Math.round((1 + p * dolly * d) * 10000) / 10000,
  };
}

/** Opciones de la escena ya ajustadas al nivel: `suave` recorre la mitad y no hace dolly. */
export function sceneOptionsFor(level: MotionLevel, options: SceneOptions): SceneOptions {
  if (level === 'cine') return options;
  if (level === 'suave') return { travel: options.travel * 0.5, dolly: 0 };
  return { travel: 0, dolly: 0 };
}

/**
 * Avance (0..1) de una sección fijada: 0 cuando su borde superior toca el borde
 * superior de la pantalla, 1 cuando su borde inferior toca el inferior.
 */
export function pinnedProgress(top: number, height: number, viewport: number): number {
  const distance = height - viewport;
  if (distance <= 0) return top <= 0 ? 1 : 0;
  return clamp(-top / distance);
}

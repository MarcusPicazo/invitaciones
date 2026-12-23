import { clamp } from './easings';

/** Pantallas de scroll que dura una escena fijada: entre media y ocho. */
export const sceneLength = (wanted: number | undefined) =>
  clamp(Number.isFinite(wanted) ? (wanted as number) : 2, 0.5, 8);

/** Alto total de la sección, en pantallas: lo que dura fijada más la pantalla que ocupa. */
export const sceneScreens = (length: number | undefined) => sceneLength(length) + 1;

/** Profundidad válida de una capa: 0 (fondo, quieto) a 1 (primer plano, el que más se mueve). */
export const layerDepth = (depth: number | undefined) =>
  clamp(Number.isFinite(depth) ? (depth as number) : 0);

/**
 * Desplazamiento vertical de una capa (en las unidades de `travel`). A mitad de
 * la escena todas las capas coinciden; las cercanas recorren más que las lejanas.
 * Es la misma cuenta que hace `Scene.css` con `--mk-progress` y `--mk-depth`.
 */
export function layerOffset(progress: number, depth: number, travel: number): number {
  return (0.5 - clamp(progress)) * layerDepth(depth) * travel;
}

/** Escala de una capa cuando la escena tiene "cámara que avanza" (`--mk-scene-zoom`). */
export function layerScale(progress: number, depth: number, zoom: number): number {
  return 1 + clamp(progress) * layerDepth(depth) * zoom;
}

/** Texto de la variable CSS: cuatro decimales bastan y evitan escrituras de más. */
export const progressValue = (progress: number) => clamp(progress).toFixed(4);

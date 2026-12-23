import { clamp } from './easings';

/**
 * Lógica de `Sound`, sin DOM: fundidos de volumen y la preferencia guardada.
 */

/** Volumen de la música de fondo: deja espacio a los cues y nunca asusta. */
export const MUSIC_VOLUME = 0.55;
/** Volumen general de los cues. */
export const CUE_VOLUME = 0.5;
export const FADE_IN_MS = 1400;
export const FADE_OUT_MS = 500;

export const SOUND_STORAGE_KEY = 'mk:sound';

export type SoundPreference = 'on' | 'off' | null;

/** Lo que el invitado eligió la última vez en esta pestaña. Solo informa: no enciende nada. */
export function parsePreference(stored: string | null | undefined): SoundPreference {
  return stored === 'on' || stored === 'off' ? stored : null;
}

/**
 * Volumen durante un fundido de `from` a `to`. La curva es de igual potencia
 * (seno), que al oído sube y baja pareja; con `durationMs <= 0` es un corte.
 */
export function fadeVolume(
  from: number,
  to: number,
  elapsedMs: number,
  durationMs: number,
): number {
  if (durationMs <= 0) return clamp(to);
  const amount = clamp(elapsedMs / durationMs);
  if (amount >= 1) return clamp(to);
  // Al subir, el seno arranca rápido; al bajar, el coseno suelta despacio y cierra rápido.
  const eased =
    to >= from ? Math.sin((amount * Math.PI) / 2) : 1 - Math.cos((amount * Math.PI) / 2);
  return clamp(from + (to - from) * eased);
}

/** `true` cuando el fundido ya terminó. */
export const fadeDone = (elapsedMs: number, durationMs: number) => elapsedMs >= durationMs;

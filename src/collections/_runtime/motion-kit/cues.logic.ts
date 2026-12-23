/**
 * Cues de sonido de la biblioteca, como recetas puras: cada cue es una lista de
 * voces (un oscilador o ruido, con su envolvente y, si hace falta, un filtro).
 * `Sound.tsx` las convierte en nodos de Web Audio; no hay archivos de audio.
 */

export const CUE_NAMES = ['stamp', 'chime', 'tick', 'whoosh', 'pop'] as const;

export type CueName = (typeof CUE_NAMES)[number];

export interface CueVoice {
  /** Forma de onda del oscilador, o `noise` para ruido blanco. */
  source: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'noise';
  /** Frecuencia inicial en Hz (no aplica al ruido). */
  frequency?: number;
  /** Si se indica, la frecuencia se desliza hasta aquí durante la voz. */
  frequencyEnd?: number;
  /** Segundos desde el inicio del cue. */
  start: number;
  /** Duración total de la voz, en segundos. */
  duration: number;
  /** Volumen máximo de la voz (0–1). */
  gain: number;
  /** Segundos que tarda en llegar al volumen máximo. El resto es caída. */
  attack: number;
  filter?: {
    type: 'lowpass' | 'highpass' | 'bandpass';
    frequency: number;
    /** Barrido del filtro hasta esta frecuencia. */
    frequencyEnd?: number;
    q?: number;
  };
}

export interface CueRecipe {
  voices: readonly CueVoice[];
}

export const CUES: Record<CueName, CueRecipe> = {
  /** Golpe seco de sello: cuerpo grave que cae, más el chasquido contra el papel. */
  stamp: {
    voices: [
      {
        source: 'sine',
        frequency: 150,
        frequencyEnd: 46,
        start: 0,
        duration: 0.16,
        gain: 0.9,
        attack: 0.004,
      },
      {
        source: 'noise',
        start: 0,
        duration: 0.07,
        gain: 0.5,
        attack: 0.002,
        filter: { type: 'lowpass', frequency: 1900, frequencyEnd: 500 },
      },
      {
        source: 'triangle',
        frequency: 92,
        start: 0.005,
        duration: 0.09,
        gain: 0.35,
        attack: 0.003,
      },
    ],
  },
  /** Campanita: una fundamental aguda y dos parciales de campana que se apagan antes. */
  chime: {
    voices: [
      { source: 'sine', frequency: 1318.5, start: 0, duration: 1.3, gain: 0.34, attack: 0.006 },
      { source: 'sine', frequency: 3639, start: 0, duration: 0.7, gain: 0.1, attack: 0.004 },
      { source: 'sine', frequency: 7120, start: 0, duration: 0.3, gain: 0.04, attack: 0.003 },
      { source: 'sine', frequency: 1975.5, start: 0.11, duration: 1.1, gain: 0.2, attack: 0.006 },
    ],
  },
  /** Clic corto de reloj o de interruptor. */
  tick: {
    voices: [
      {
        source: 'square',
        frequency: 2100,
        start: 0,
        duration: 0.028,
        gain: 0.14,
        attack: 0.001,
        filter: { type: 'highpass', frequency: 1200 },
      },
      { source: 'sine', frequency: 1050, start: 0, duration: 0.04, gain: 0.12, attack: 0.001 },
    ],
  },
  /** Soplo de aire: ruido con un filtro que sube (una cortina, una página, un velo). */
  whoosh: {
    voices: [
      {
        source: 'noise',
        start: 0,
        duration: 0.55,
        gain: 0.32,
        attack: 0.26,
        filter: { type: 'bandpass', frequency: 320, frequencyEnd: 2600, q: 0.9 },
      },
    ],
  },
  /** Burbuja que revienta: un silbido muy corto hacia arriba. */
  pop: {
    voices: [
      {
        source: 'sine',
        frequency: 380,
        frequencyEnd: 920,
        start: 0,
        duration: 0.09,
        gain: 0.5,
        attack: 0.004,
      },
      {
        source: 'noise',
        start: 0,
        duration: 0.03,
        gain: 0.12,
        attack: 0.001,
        filter: { type: 'highpass', frequency: 2400 },
      },
    ],
  },
};

/** Volumen mínimo de una caída exponencial (Web Audio no acepta llegar a 0). */
export const SILENCE = 0.0001;

/** Duración total de un cue, en segundos. */
export function cueDuration(recipe: CueRecipe): number {
  return recipe.voices.reduce(
    (longest, voice) => Math.max(longest, voice.start + voice.duration),
    0,
  );
}

/**
 * Volumen de una voz en el instante `time` (segundos desde el inicio del cue):
 * sube en línea recta durante `attack` y cae de forma exponencial hasta el final.
 * Es la misma curva que programa `Sound.tsx` en el nodo de ganancia.
 */
export function voiceGainAt(voice: CueVoice, time: number): number {
  const local = time - voice.start;
  if (local < 0 || local >= voice.duration) return 0;
  const attack = Math.min(voice.attack, voice.duration);
  if (local < attack) return SILENCE + (voice.gain - SILENCE) * (local / attack);
  const fall = (local - attack) / Math.max(1e-6, voice.duration - attack);
  return voice.gain * Math.pow(SILENCE / voice.gain, fall);
}

/** Frecuencia de una voz en el instante `time`: deslizamiento exponencial si tiene `frequencyEnd`. */
export function voiceFrequencyAt(voice: CueVoice, time: number): number {
  const from = voice.frequency ?? 0;
  if (!voice.frequencyEnd || from <= 0) return from;
  const amount = Math.min(1, Math.max(0, (time - voice.start) / voice.duration));
  return from * Math.pow(voice.frequencyEnd / from, amount);
}

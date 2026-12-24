'use client';

import { useSyncExternalStore } from 'react';

/**
 * Sonido del sitio: siempre opt-in. Solo suena si el visitante eligió "Entrar
 * con sonido" en la obertura (o lo enciende después); la elección vive en
 * `sessionStorage` y dura lo que la pestaña.
 *
 * ```ts
 * const sound = useSiteSound();        // true | false
 * setSiteSound(true);                  // interruptor del pie
 * playSiteCue('enter');                // no hace nada si el sonido está apagado
 * ```
 */
const SOUND_KEY = 'sitio:sonido';
const CHANGE_EVENT = 'sitio:sonido-cambia';

export function readSiteSound(): boolean {
  try {
    return window.sessionStorage.getItem(SOUND_KEY) === 'on';
  } catch {
    return false;
  }
}

export function setSiteSound(on: boolean): void {
  try {
    window.sessionStorage.setItem(SOUND_KEY, on ? 'on' : 'off');
  } catch {
    // Sin almacenamiento: vale solo hasta recargar.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}

export function useSiteSound(): boolean {
  return useSyncExternalStore(subscribe, readSiteSound, () => false);
}

type Cue = 'enter' | 'tap';

/** Notas (Hz) y duración de cada cue: cortos y suaves. */
const CUES: Record<Cue, { notes: number[]; seconds: number }> = {
  enter: { notes: [392, 587.33, 783.99], seconds: 0.9 },
  tap: { notes: [659.25], seconds: 0.18 },
};

let context: AudioContext | undefined;

/** Un cue corto con Web Audio (sin archivos). Debe llamarse desde un gesto. */
export function playSiteCue(cue: Cue): void {
  if (!readSiteSound()) return;
  try {
    context ??= new AudioContext();
    const audio = context;
    const { notes, seconds } = CUES[cue];
    notes.forEach((frequency, index) => {
      const start = audio.currentTime + index * 0.09;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + seconds + 0.05);
    });
  } catch {
    // Sin Web Audio: el sitio sigue en silencio.
  }
}

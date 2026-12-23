'use client';

import { useEffect, useSyncExternalStore } from 'react';

import { getSound, type MusicOptions, type SoundController, type SoundState } from './sound.logic';

import './motion-kit.css';

const SERVER_STATE: SoundState = { unlocked: false, muted: true };
const serverSnapshot = () => SERVER_STATE;

/** Estado del sonido y su controlador. Por defecto, el compartido de la página. */
export function useSound(controller?: SoundController): SoundState & { sound: SoundController } {
  const sound = controller ?? getSound();
  const state = useSyncExternalStore(sound.subscribe, sound.getState, serverSnapshot);
  return { ...state, sound };
}

interface SoundProps extends MusicOptions {
  /** Música de fondo: URL o archivo. Empieza solo cuando el invitado entra con sonido. */
  music?: string | Blob | null;
  controller?: SoundController;
}

/**
 * Registra la música de la pieza. No pinta nada y nunca reproduce sola: suena
 * cuando el invitado elige "Entrar con sonido" (`<Intro sound={getSound()}>`) o
 * prende el botón de sonido.
 */
export function Sound({ music = null, volume, loop, controller }: SoundProps) {
  const sound = controller ?? getSound();

  useEffect(() => {
    sound.setMusic(music, { volume, loop });
    return () => sound.setMusic(null);
  }, [sound, music, volume, loop]);

  useEffect(() => {
    const onVisibility = () => sound.setPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [sound]);

  return null;
}

export interface SoundToggleLabels {
  /** Nombre del control, p. ej. "Sonido". */
  label: string;
  /** Estado con sonido, p. ej. "ON". */
  on: string;
  /** Estado en silencio, p. ej. "OFF". */
  off: string;
}

interface SoundToggleProps {
  labels: SoundToggleLabels;
  controller?: SoundController;
  className?: string;
}

/** Botón persistente de sonido. Recuerda la elección entre visitas. */
export function SoundToggle({ labels, controller, className }: SoundToggleProps) {
  const { unlocked, muted, sound } = useSound(controller);
  const on = unlocked && !muted;
  return (
    <button
      type="button"
      className={className ? `mk-toggle ${className}` : 'mk-toggle'}
      aria-pressed={on}
      data-mk-sound=""
      onClick={() => sound.toggleMuted()}
    >
      <span className="mk-toggle-label">{labels.label}</span>
      <span className="mk-toggle-track" aria-hidden="true">
        <span className="mk-toggle-thumb" />
      </span>
      <span className="mk-toggle-state">{on ? labels.on : labels.off}</span>
    </button>
  );
}

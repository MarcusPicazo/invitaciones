'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { onTick } from './clock';
import { CUES, SILENCE, type CueName, type CueRecipe } from './cues.logic';
import type { MotionLevel } from './levels';
import { useMotionLevel } from './MotionLevel';
import {
  CUE_VOLUME,
  FADE_IN_MS,
  FADE_OUT_MS,
  fadeVolume,
  MUSIC_VOLUME,
  parsePreference,
  SOUND_STORAGE_KEY,
  type SoundPreference,
} from './sound.logic';

import './Sound.css';

/**
 * Sound · audio opt-in: música de fondo, cues cortos y botón de silencio.
 *
 * Cómo se usa desde una colección: envuelve la pieza con `SoundProvider` y
 * enciende el sonido SOLO desde un gesto del invitado (el botón "Entrar con
 * sonido" de la apertura o el `SoundToggle`). Nada suena antes de eso.
 *
 * ```tsx
 * <SoundProvider music={data.appearance.music}>
 *   <Intro onEnter={(withSound) => sound.setEnabled(withSound)} … />
 *   <SoundToggle labels={{ label: t('sound.label'), mute: t('sound.mute'), unmute: t('sound.unmute') }} />
 * </SoundProvider>
 *
 * const { playCue } = useSound();
 * <ConfirmRitual onCue={playCue} … />   // suena solo si el invitado encendió el sonido
 * ```
 *
 * - Música: un `<audio>` creado al encender, en bucle, con fundido de entrada y
 *   de salida; se pausa con la pestaña oculta.
 * - Cues (`stamp`, `chime`, `tick`, `whoosh`, `pop`): sintetizados con Web
 *   Audio, sin archivos.
 * - La elección se recuerda en la pestaña (`preference`) para que la apertura
 *   marque el botón adecuado, pero tras recargar el sonido NO vuelve solo.
 * - Funciona igual en todos los niveles; en `minimo` los fundidos son un corte
 *   (no se pide ningún cuadro al reloj).
 */
export interface SoundMusic {
  src?: string;
  title?: string;
}

export interface SoundControl {
  /** `true` si el invitado encendió el sonido en esta visita. */
  enabled: boolean;
  /** Enciende o apaga. `true` debe llamarse desde un clic o un toque. */
  setEnabled: (enabled: boolean) => void;
  toggle: () => void;
  /** Toca un cue corto. No hace nada si el sonido está apagado. */
  playCue: (name: CueName) => void;
  /** `true` si el evento tiene música de fondo. */
  musicAvailable: boolean;
  /** Lo que eligió la última vez en esta pestaña (`null` si aún no elige). */
  preference: SoundPreference;
}

const inert: SoundControl = {
  enabled: false,
  setEnabled: () => {},
  toggle: () => {},
  playCue: () => {},
  musicAvailable: false,
  preference: null,
};

const SoundContext = createContext<SoundControl>(inert);

/** Control de sonido de la pieza. Fuera de un `SoundProvider` no hace nada (y no falla). */
export const useSound = (): SoundControl => useContext(SoundContext);

const PREFERENCE_EVENT = 'mk:sound-change';

function subscribeToPreference(onChange: () => void) {
  window.addEventListener(PREFERENCE_EVENT, onChange);
  return () => window.removeEventListener(PREFERENCE_EVENT, onChange);
}

function readPreference(): SoundPreference {
  try {
    return parsePreference(window.sessionStorage.getItem(SOUND_STORAGE_KEY));
  } catch {
    return null;
  }
}

function writePreference(enabled: boolean) {
  try {
    window.sessionStorage.setItem(SOUND_STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Sin almacenamiento (modo privado): la elección vale solo mientras dure la página.
  }
  window.dispatchEvent(new Event(PREFERENCE_EVENT));
}

function createAudioContext(): AudioContext | null {
  const Constructor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Constructor) return null;
  try {
    return new Constructor();
  } catch {
    return null;
  }
}

/** Un segundo de ruido blanco, compartido por todos los cues de un contexto. */
function createNoise(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
  return buffer;
}

/** Convierte una receta en nodos de Web Audio y los programa para sonar ya. */
function renderCue(context: AudioContext, recipe: CueRecipe, noise: AudioBuffer): void {
  const now = context.currentTime + 0.01;
  for (const voice of recipe.voices) {
    const from = now + voice.start;
    const until = from + voice.duration;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(SILENCE, from);
    envelope.gain.linearRampToValueAtTime(
      voice.gain * CUE_VOLUME,
      from + Math.min(voice.attack, voice.duration),
    );
    envelope.gain.exponentialRampToValueAtTime(SILENCE, until);

    let source: AudioScheduledSourceNode;
    if (voice.source === 'noise') {
      const player = context.createBufferSource();
      player.buffer = noise;
      source = player;
    } else {
      const oscillator = context.createOscillator();
      oscillator.type = voice.source;
      oscillator.frequency.setValueAtTime(voice.frequency ?? 440, from);
      if (voice.frequencyEnd) {
        oscillator.frequency.exponentialRampToValueAtTime(voice.frequencyEnd, until);
      }
      source = oscillator;
    }

    let tail: AudioNode = source;
    if (voice.filter) {
      const filter = context.createBiquadFilter();
      filter.type = voice.filter.type;
      filter.frequency.setValueAtTime(voice.filter.frequency, from);
      if (voice.filter.frequencyEnd) {
        filter.frequency.exponentialRampToValueAtTime(voice.filter.frequencyEnd, until);
      }
      if (voice.filter.q) filter.Q.value = voice.filter.q;
      source.connect(filter);
      tail = filter;
    }
    tail.connect(envelope);
    envelope.connect(context.destination);
    source.onended = () => {
      envelope.disconnect();
      tail.disconnect();
    };
    source.start(from);
    source.stop(until + 0.03);
  }
}

export interface SoundProviderProps {
  /** Música de fondo del evento (`appearance.music`). Sin `src`, solo hay cues. */
  music?: SoundMusic | null;
  children: ReactNode;
  /** Fuerza el nivel en lugar de leerlo del contexto (solo afecta a los fundidos). */
  level?: MotionLevel;
}

export function SoundProvider({ music, children, level: forcedLevel }: SoundProviderProps) {
  const contextLevel = useMotionLevel();
  const instant = (forcedLevel ?? contextLevel) === 'minimo';
  const src = music?.src || undefined;

  const [enabled, setEnabledState] = useState(false);
  const preference = useSyncExternalStore(subscribeToPreference, readPreference, () => null);

  const enabledRef = useRef(false);
  const instantRef = useRef(instant);
  const srcRef = useRef(src);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const noiseRef = useRef<AudioBuffer | null>(null);
  const stopFadeRef = useRef<(() => void) | null>(null);

  const fadeTo = useCallback((audio: HTMLAudioElement, target: number, durationMs: number) => {
    stopFadeRef.current?.();
    stopFadeRef.current = null;
    const finish = () => {
      audio.volume = target;
      if (target === 0) audio.pause();
    };
    if (instantRef.current || durationMs <= 0) {
      finish();
      return;
    }
    const from = audio.volume;
    let elapsed = 0;
    const stop = onTick((_time, deltaMs) => {
      elapsed += deltaMs;
      if (elapsed >= durationMs) {
        stop();
        stopFadeRef.current = null;
        finish();
        return;
      }
      audio.volume = fadeVolume(from, target, elapsed, durationMs);
    });
    stopFadeRef.current = stop;
  }, []);

  const startMusic = useCallback(() => {
    const wanted = srcRef.current;
    if (!wanted) return;
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.loop = true;
      audio.preload = 'auto';
      audioRef.current = audio;
    }
    if (audio.dataset.mkSrc !== wanted) {
      audio.dataset.mkSrc = wanted;
      audio.src = wanted;
    }
    const playing = audio;
    if (playing.paused) playing.volume = instantRef.current ? MUSIC_VOLUME : 0;
    void playing
      .play()
      .then(() => {
        if (enabledRef.current) fadeTo(playing, MUSIC_VOLUME, FADE_IN_MS);
        else playing.pause();
      })
      .catch((error: unknown) => {
        // Sin gesto del invitado, el navegador no deja sonar: el control vuelve a "apagado".
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          enabledRef.current = false;
          setEnabledState(false);
        }
      });
  }, [fadeTo]);

  const setEnabled = useCallback(
    (next: boolean) => {
      enabledRef.current = next;
      setEnabledState(next);
      writePreference(next);
      if (next) {
        contextRef.current ??= createAudioContext();
        void contextRef.current?.resume().catch(() => {});
        startMusic();
      } else if (audioRef.current) {
        fadeTo(audioRef.current, 0, FADE_OUT_MS);
      }
    },
    [fadeTo, startMusic],
  );

  const toggle = useCallback(() => setEnabled(!enabledRef.current), [setEnabled]);

  const playCue = useCallback((name: CueName) => {
    if (!enabledRef.current) return;
    const context = (contextRef.current ??= createAudioContext());
    if (!context) return;
    if (context.state === 'suspended') void context.resume().catch(() => {});
    noiseRef.current ??= createNoise(context);
    renderCue(context, CUES[name], noiseRef.current);
  }, []);

  // El nivel y la música pueden cambiar con la pieza abierta (Estudio).
  useEffect(() => {
    instantRef.current = instant;
  }, [instant]);

  useEffect(() => {
    srcRef.current = src;
    const audio = audioRef.current;
    if (!src && audio) {
      stopFadeRef.current?.();
      stopFadeRef.current = null;
      audio.pause();
      return;
    }
    if (src && enabledRef.current && audio?.dataset.mkSrc !== src) startMusic();
  }, [src, startMusic]);

  // Con la pestaña oculta la música se pausa; al volver sigue, si estaba encendida.
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.visibilityState === 'hidden') {
        stopFadeRef.current?.();
        stopFadeRef.current = null;
        audio.pause();
      } else if (enabledRef.current) {
        startMusic();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [startMusic]);

  // Limpieza total al desmontar: reloj, audio y contexto.
  useEffect(
    () => () => {
      enabledRef.current = false;
      stopFadeRef.current?.();
      stopFadeRef.current = null;
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        audioRef.current = null;
      }
      void contextRef.current?.close().catch(() => {});
      contextRef.current = null;
      noiseRef.current = null;
    },
    [],
  );

  const value = useMemo<SoundControl>(
    () => ({ enabled, setEnabled, toggle, playCue, musicAvailable: Boolean(src), preference }),
    [enabled, setEnabled, toggle, playCue, src, preference],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export interface SoundToggleLabels {
  /** Nombre del control: "Sonido". */
  label: string;
  /** Qué hace al pulsarlo si está encendido: "Silenciar la música". */
  mute: string;
  /** Qué hace al pulsarlo si está apagado: "Poner la música". */
  unmute: string;
}

export interface SoundToggleProps {
  labels: SoundToggleLabels;
  className?: string;
}

/**
 * Botón persistente de sonido (44 px, `aria-pressed`). Como es un clic, también
 * sirve para encender el sonido por primera vez.
 */
export function SoundToggle({ labels, className }: SoundToggleProps) {
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      className={className ? `mk-sound-toggle ${className}` : 'mk-sound-toggle'}
      aria-pressed={enabled}
      aria-label={labels.label}
      title={enabled ? labels.mute : labels.unmute}
      data-sound={enabled ? 'on' : 'off'}
      onClick={toggle}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
        <g className="mk-sound-toggle__waves">
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
          <path d="M18 6.8a7.4 7.4 0 0 1 0 10.4" />
        </g>
        <path className="mk-sound-toggle__slash" d="M15.5 9.5l5 5m0-5l-5 5" />
      </svg>
    </button>
  );
}

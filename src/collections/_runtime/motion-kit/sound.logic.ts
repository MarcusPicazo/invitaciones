/**
 * Sonido de las piezas: siempre opt-in.
 *
 * Nada suena hasta que el invitado lo pide con un gesto (el botón "Entrar con
 * sonido" de `Intro`, o el botón de sonido). Los navegadores además bloquean el
 * audio sin gesto, así que `unlock()` debe llamarse dentro del `click`.
 *
 * Este archivo no usa React: es un pequeño almacén con suscripción, fácil de
 * probar inyectando el almacenamiento y la fábrica de audio.
 */

export interface SoundState {
  /** El invitado ya hizo el gesto de entrar. Antes de eso nada suena. */
  unlocked: boolean;
  /** Silenciado. Se recuerda entre visitas. */
  muted: boolean;
}

/** Lo que el almacén necesita de un `HTMLAudioElement`. */
export interface AudioLike {
  src: string;
  loop: boolean;
  volume: number;
  currentTime: number;
  preload: string;
  play: () => Promise<void> | void;
  pause: () => void;
}

export interface SoundOptions {
  /** `null` desactiva la persistencia. Por defecto, `localStorage`. */
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
  storageKey?: string;
  createAudio?: (src: string) => AudioLike;
}

export interface MusicOptions {
  /** 0..1. Por defecto 0.6. */
  volume?: number;
  /** Por defecto `true`. */
  loop?: boolean;
}

export interface SoundController {
  getState: () => SoundState;
  subscribe: (listener: () => void) => () => void;
  /** `true` si ahora mismo puede sonar algo. */
  isAudible: () => boolean;
  /** Llamar dentro del gesto de entrar. `withSound: false` deja todo en silencio. */
  unlock: (withSound: boolean) => void;
  setMuted: (muted: boolean) => void;
  /** Alterna el silencio. Si aún no se desbloqueó, este gesto lo desbloquea con sonido. */
  toggleMuted: () => void;
  /** Música de fondo por URL o archivo (`Blob`/`File`). `null` la quita. */
  setMusic: (source: string | Blob | null, options?: MusicOptions) => void;
  /** Sonido corto (sello, campanita). No suena si está en silencio. */
  cue: (src: string, options?: { volume?: number }) => void;
  /** Pausa o reanuda la música cuando la pestaña se oculta o vuelve. */
  setPageHidden: (hidden: boolean) => void;
  dispose: () => void;
}

export const SOUND_STORAGE_KEY = 'mk-sound-muted';

/** Lee el silencio guardado. Si no hay nada (o el almacenamiento falla): `fallback`. */
export function readMuted(
  storage: Pick<Storage, 'getItem'> | null | undefined,
  key: string = SOUND_STORAGE_KEY,
  fallback = true,
): boolean {
  try {
    const raw = storage?.getItem(key);
    if (raw === '1') return true;
    if (raw === '0') return false;
  } catch {
    // Modo privado o almacenamiento bloqueado: se usa el valor por defecto.
  }
  return fallback;
}

/** Guarda el silencio. Nunca lanza. */
export function writeMuted(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  muted: boolean,
  key: string = SOUND_STORAGE_KEY,
): void {
  try {
    storage?.setItem(key, muted ? '1' : '0');
  } catch {
    // Sin almacenamiento la preferencia dura solo esta visita.
  }
}

function defaultStorage(): Pick<Storage, 'getItem' | 'setItem'> | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function defaultAudio(src: string): AudioLike {
  const audio = new Audio();
  audio.preload = 'none';
  audio.src = src;
  return audio;
}

const clampVolume = (volume: number) => Math.min(1, Math.max(0, volume));

/** Crea un controlador de sonido independiente. Las piezas usan el compartido: `getSound()`. */
export function createSound(options: SoundOptions = {}): SoundController {
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  const key = options.storageKey ?? SOUND_STORAGE_KEY;
  const createAudio = options.createAudio ?? defaultAudio;

  let state: SoundState = { unlocked: false, muted: readMuted(storage, key) };
  const listeners = new Set<() => void>();
  const cues = new Map<string, AudioLike>();
  let music: AudioLike | undefined;
  let musicSource: string | undefined;
  let objectUrl: string | undefined;
  let hidden = false;

  const audible = () => state.unlocked && !state.muted;

  const safePlay = (audio: AudioLike) => {
    try {
      const result = audio.play();
      // El navegador puede rechazar la reproducción: no es un error de la pieza.
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch {
      // Igual que arriba.
    }
  };

  const syncMusic = () => {
    if (!music) return;
    if (audible() && !hidden) safePlay(music);
    else music.pause();
  };

  const update = (next: SoundState) => {
    if (next.unlocked === state.unlocked && next.muted === state.muted) return;
    state = next;
    syncMusic();
    listeners.forEach((listener) => listener());
  };

  const releaseMusic = () => {
    music?.pause();
    music = undefined;
    musicSource = undefined;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = undefined;
  };

  const setMuted = (muted: boolean) => {
    writeMuted(storage, muted, key);
    update({ ...state, muted });
  };

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isAudible: audible,
    unlock(withSound) {
      writeMuted(storage, !withSound, key);
      update({ unlocked: true, muted: !withSound });
    },
    setMuted,
    toggleMuted() {
      if (!state.unlocked) {
        writeMuted(storage, false, key);
        update({ unlocked: true, muted: false });
      } else setMuted(!state.muted);
    },
    setMusic(source, musicOptions = {}) {
      if (source === null) {
        releaseMusic();
        return;
      }
      if (typeof source === 'string' && source === musicSource) return;
      releaseMusic();
      const src = typeof source === 'string' ? source : (objectUrl = URL.createObjectURL(source));
      musicSource = typeof source === 'string' ? source : undefined;
      music = createAudio(src);
      music.loop = musicOptions.loop ?? true;
      music.volume = clampVolume(musicOptions.volume ?? 0.6);
      syncMusic();
    },
    cue(src, cueOptions = {}) {
      if (!audible() || hidden) return;
      let audio = cues.get(src);
      if (!audio) {
        audio = createAudio(src);
        cues.set(src, audio);
      }
      audio.volume = clampVolume(cueOptions.volume ?? 0.8);
      try {
        audio.currentTime = 0;
      } catch {
        // Algunos navegadores no dejan mover un audio que aún no cargó.
      }
      safePlay(audio);
    },
    setPageHidden(next) {
      hidden = next;
      syncMusic();
    },
    dispose() {
      releaseMusic();
      cues.forEach((audio) => audio.pause());
      cues.clear();
      listeners.clear();
    },
  };
}

let shared: SoundController | undefined;

/** El controlador compartido de la página. */
export function getSound(): SoundController {
  shared ??= createSound();
  return shared;
}

import { describe, expect, it, vi } from 'vitest';

import {
  createSound,
  readMuted,
  SOUND_STORAGE_KEY,
  writeMuted,
  type AudioLike,
} from './sound.logic';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    data,
  };
}

function fakeAudio() {
  const created: Array<AudioLike & { playing: boolean }> = [];
  const createAudio = (src: string) => {
    const audio = {
      src,
      loop: false,
      volume: 1,
      currentTime: 0,
      preload: 'none',
      playing: false,
      play() {
        audio.playing = true;
        return Promise.resolve();
      },
      pause() {
        audio.playing = false;
      },
    };
    created.push(audio);
    return audio;
  };
  return { created, createAudio };
}

describe('Sound', () => {
  it('nada suena antes del gesto de entrar', () => {
    const { created, createAudio } = fakeAudio();
    const sound = createSound({
      storage: memoryStorage({ [SOUND_STORAGE_KEY]: '0' }),
      createAudio,
    });
    sound.setMusic('/vals.mp3');
    sound.cue('/sello.mp3');
    expect(sound.isAudible()).toBe(false);
    expect(created).toHaveLength(1);
    expect(created[0]?.playing).toBe(false);
  });

  it('entrar con sonido arranca la música y guarda la elección', () => {
    const storage = memoryStorage();
    const { created, createAudio } = fakeAudio();
    const sound = createSound({ storage, createAudio });
    const listener = vi.fn();
    sound.subscribe(listener);
    sound.setMusic('/vals.mp3', { volume: 2 });
    sound.unlock(true);
    expect(created[0]?.playing).toBe(true);
    expect(created[0]?.loop).toBe(true);
    expect(created[0]?.volume).toBe(1);
    expect(storage.data.get(SOUND_STORAGE_KEY)).toBe('0');
    expect(listener).toHaveBeenCalledTimes(1);
    expect(sound.getState()).toEqual({ unlocked: true, muted: false });
  });

  it('entrar sin sonido deja todo en silencio, cues incluidos', () => {
    const storage = memoryStorage();
    const { created, createAudio } = fakeAudio();
    const sound = createSound({ storage, createAudio });
    sound.setMusic('/vals.mp3');
    sound.unlock(false);
    sound.cue('/sello.mp3');
    expect(created).toHaveLength(1);
    expect(created[0]?.playing).toBe(false);
    expect(storage.data.get(SOUND_STORAGE_KEY)).toBe('1');
  });

  it('el botón de sonido alterna y, si hace falta, desbloquea', () => {
    const { created, createAudio } = fakeAudio();
    const sound = createSound({ storage: null, createAudio });
    sound.setMusic('/vals.mp3');
    sound.toggleMuted();
    expect(sound.getState()).toEqual({ unlocked: true, muted: false });
    expect(created[0]?.playing).toBe(true);
    sound.toggleMuted();
    expect(created[0]?.playing).toBe(false);
  });

  it('los cues reutilizan su audio y respetan el volumen', () => {
    const { created, createAudio } = fakeAudio();
    const sound = createSound({ storage: null, createAudio });
    sound.unlock(true);
    sound.cue('/sello.mp3', { volume: 0.3 });
    sound.cue('/sello.mp3');
    expect(created).toHaveLength(1);
    expect(created[0]?.volume).toBe(0.8);
    expect(created[0]?.playing).toBe(true);
  });

  it('la música se pausa con la pestaña oculta y vuelve al regresar', () => {
    const { created, createAudio } = fakeAudio();
    const sound = createSound({ storage: null, createAudio });
    sound.setMusic('/vals.mp3');
    sound.unlock(true);
    sound.setPageHidden(true);
    expect(created[0]?.playing).toBe(false);
    sound.setPageHidden(false);
    expect(created[0]?.playing).toBe(true);
    sound.setMusic(null);
    expect(created[0]?.playing).toBe(false);
  });

  it('un rechazo del navegador al reproducir no rompe nada', () => {
    const sound = createSound({
      storage: null,
      createAudio: (src) => ({
        src,
        loop: false,
        volume: 1,
        currentTime: 0,
        preload: 'none',
        play: () => Promise.reject(new Error('NotAllowedError')),
        pause: () => {},
      }),
    });
    sound.setMusic('/vals.mp3');
    expect(() => sound.unlock(true)).not.toThrow();
  });

  it('el silencio persiste aunque el almacenamiento falle', () => {
    const broken = {
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('bloqueado');
      },
    };
    expect(readMuted(broken)).toBe(true);
    expect(() => writeMuted(broken, false)).not.toThrow();
    expect(readMuted(memoryStorage({ [SOUND_STORAGE_KEY]: '0' }))).toBe(false);
    expect(readMuted(memoryStorage({ [SOUND_STORAGE_KEY]: '1' }))).toBe(true);
    expect(readMuted(null, SOUND_STORAGE_KEY, false)).toBe(false);
    const sound = createSound({ storage: broken });
    expect(() => sound.unlock(true)).not.toThrow();
    expect(sound.isAudible()).toBe(true);
  });
});

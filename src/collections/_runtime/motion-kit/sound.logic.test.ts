import { describe, expect, it } from 'vitest';

import { fadeDone, fadeVolume, MUSIC_VOLUME, parsePreference } from './sound.logic';

describe('fundido de volumen', () => {
  it('empieza en el volumen de partida y termina en el de llegada', () => {
    expect(fadeVolume(0, MUSIC_VOLUME, 0, 1400)).toBe(0);
    expect(fadeVolume(0, MUSIC_VOLUME, 1400, 1400)).toBeCloseTo(MUSIC_VOLUME);
    expect(fadeVolume(MUSIC_VOLUME, 0, 0, 500)).toBeCloseTo(MUSIC_VOLUME);
    expect(fadeVolume(MUSIC_VOLUME, 0, 500, 500)).toBeCloseTo(0);
  });

  it('sube y baja sin retroceder', () => {
    let up = -1;
    let down = 2;
    for (let elapsed = 0; elapsed <= 1000; elapsed += 50) {
      const rising = fadeVolume(0, 0.6, elapsed, 1000);
      const falling = fadeVolume(0.6, 0, elapsed, 1000);
      expect(rising).toBeGreaterThanOrEqual(up);
      expect(falling).toBeLessThanOrEqual(down);
      up = rising;
      down = falling;
    }
  });

  it('con duración 0 (nivel mínimo) es un corte directo', () => {
    expect(fadeVolume(0, 0.55, 0, 0)).toBe(0.55);
    expect(fadeVolume(0.55, 0, 0, 0)).toBe(0);
  });

  it('nunca se sale de 0–1 aunque el tiempo se pase', () => {
    expect(fadeVolume(0, 1, 9999, 100)).toBe(1);
    expect(fadeVolume(1, 0, 9999, 100)).toBe(0);
    expect(fadeVolume(0, 5, 100, 100)).toBe(1);
    expect(fadeVolume(0.3, 0.6, -50, 100)).toBeCloseTo(0.3);
  });

  it('fadeDone avisa cuando ya pasó la duración', () => {
    expect(fadeDone(99, 100)).toBe(false);
    expect(fadeDone(100, 100)).toBe(true);
  });
});

describe('preferencia guardada', () => {
  it('solo reconoce "on" y "off"', () => {
    expect(parsePreference('on')).toBe('on');
    expect(parsePreference('off')).toBe('off');
    for (const value of [null, undefined, '', 'true', 'ON']) {
      expect(parsePreference(value)).toBeNull();
    }
  });
});

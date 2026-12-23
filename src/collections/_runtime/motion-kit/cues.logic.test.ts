import { describe, expect, it } from 'vitest';

import {
  CUE_NAMES,
  cueDuration,
  CUES,
  SILENCE,
  voiceFrequencyAt,
  voiceGainAt,
  type CueVoice,
} from './cues.logic';

describe('recetas de cues', () => {
  it('hay una receta por cada nombre', () => {
    expect(Object.keys(CUES).sort()).toEqual([...CUE_NAMES].sort());
  });

  it.each(CUE_NAMES)('%s: voces válidas, cortas y sin saturar', (name) => {
    const recipe = CUES[name];
    expect(recipe.voices.length).toBeGreaterThan(0);
    expect(cueDuration(recipe)).toBeGreaterThan(0);
    // Son cues, no música: ninguno pasa de segundo y medio.
    expect(cueDuration(recipe)).toBeLessThanOrEqual(1.5);
    for (const voice of recipe.voices) {
      expect(voice.start).toBeGreaterThanOrEqual(0);
      expect(voice.duration).toBeGreaterThan(0);
      expect(voice.attack).toBeGreaterThan(0);
      expect(voice.attack).toBeLessThan(voice.duration);
      expect(voice.gain).toBeGreaterThan(0);
      expect(voice.gain).toBeLessThanOrEqual(1);
      if (voice.source !== 'noise') {
        expect(voice.frequency).toBeGreaterThan(20);
        expect(voice.frequency).toBeLessThan(12000);
      }
      if (voice.filter) expect(voice.filter.frequency).toBeGreaterThan(0);
    }
  });

  it('el sello es seco y grave; la campana, larga y aguda', () => {
    expect(cueDuration(CUES.stamp)).toBeLessThan(0.25);
    expect(cueDuration(CUES.tick)).toBeLessThan(0.08);
    expect(cueDuration(CUES.chime)).toBeGreaterThan(0.8);
    const lowest = (name: (typeof CUE_NAMES)[number]) =>
      Math.min(...CUES[name].voices.map((voice) => voice.frequency ?? Infinity));
    expect(lowest('stamp')).toBeLessThan(200);
    expect(lowest('chime')).toBeGreaterThan(1000);
  });

  it('el soplo y la burbuja barren hacia arriba', () => {
    expect(CUES.whoosh.voices[0]?.filter?.frequencyEnd).toBeGreaterThan(
      CUES.whoosh.voices[0]?.filter?.frequency ?? Infinity,
    );
    expect(CUES.pop.voices[0]?.frequencyEnd).toBeGreaterThan(CUES.pop.voices[0]?.frequency ?? 0);
  });
});

describe('envolvente de una voz', () => {
  const voice: CueVoice = {
    source: 'sine',
    frequency: 400,
    frequencyEnd: 100,
    start: 0.1,
    duration: 0.4,
    gain: 0.8,
    attack: 0.05,
  };

  it('está en silencio antes de empezar y después de terminar', () => {
    expect(voiceGainAt(voice, 0)).toBe(0);
    expect(voiceGainAt(voice, 0.5)).toBe(0);
    expect(voiceGainAt(voice, 2)).toBe(0);
  });

  it('sube hasta el máximo durante el ataque y luego solo cae', () => {
    expect(voiceGainAt(voice, 0.1)).toBeCloseTo(SILENCE);
    expect(voiceGainAt(voice, 0.125)).toBeCloseTo(0.4, 2);
    expect(voiceGainAt(voice, 0.15)).toBeCloseTo(0.8);
    let previous = voiceGainAt(voice, 0.15);
    for (let time = 0.16; time < 0.5; time += 0.01) {
      const now = voiceGainAt(voice, time);
      expect(now).toBeLessThan(previous);
      previous = now;
    }
    expect(previous).toBeLessThan(0.01);
  });

  it('la frecuencia se desliza de la inicial a la final', () => {
    expect(voiceFrequencyAt(voice, 0.1)).toBeCloseTo(400);
    expect(voiceFrequencyAt(voice, 0.3)).toBeCloseTo(200);
    expect(voiceFrequencyAt(voice, 0.5)).toBeCloseTo(100);
    expect(voiceFrequencyAt({ ...voice, frequencyEnd: undefined }, 0.3)).toBe(400);
  });
});

'use client';

import { useEffect, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { CUE_NAMES } from '../cues.logic';
import { getKitTranslator } from '../messages';
import { SoundProvider, SoundToggle, useSound } from '../Sound';

import './group-b.css';

/** Rótulos del tablero interno. */
const COPY: Record<
  Locale,
  {
    cues: string;
    state: string;
    on: string;
    off: string;
    music: string;
    remembered: string;
    note: string;
  }
> = {
  en: {
    cues: 'Cues (only audible once sound is on)',
    state: 'Sound',
    on: 'on',
    off: 'off',
    music: 'Sample music: a loop synthesized in the browser',
    remembered: 'Remembered choice',
    note: 'Nothing plays until you press “Enter with sound” or the toggle. After a reload the choice is remembered, but sound stays off until you press again.',
  },
  es: {
    cues: 'Cues (solo suenan con el sonido encendido)',
    state: 'Sonido',
    on: 'encendido',
    off: 'apagado',
    music: 'Música de muestra: un bucle sintetizado en el navegador',
    remembered: 'Elección recordada',
    note: 'Nada suena hasta que pulsas “Entrar con sonido” o el botón. Tras recargar, la elección se recuerda, pero el sonido sigue apagado hasta que vuelvas a pulsar.',
  },
};

/**
 * Bucle de muestra en formato WAV (acordes suaves), generado en memoria: el
 * repositorio no lleva archivos de audio. Cada nota da un número entero de
 * vueltas en los 8 segundos, así que el bucle no tiene salto.
 */
function sampleLoop(): Blob {
  const rate = 22050;
  const seconds = 8;
  const total = rate * seconds;
  const chords = [
    [220, 277.125, 329.625, 415.25],
    [196, 246.875, 293.625, 369.875],
    [174.625, 220, 261.625, 329.625],
    [196, 246.875, 293.625, 440],
  ];
  const pcm = new Int16Array(total);
  const span = total / chords.length;
  for (let index = 0; index < total; index += 1) {
    const time = index / rate;
    const chord = chords[Math.floor(index / span) % chords.length] ?? [];
    const local = (index % span) / span;
    // Cada acorde entra y sale con suavidad para que no haya clics.
    const swell = Math.sin(Math.PI * local) ** 0.6;
    let sample = 0;
    chord.forEach((frequency, voice) => {
      sample += Math.sin(2 * Math.PI * frequency * time) * (0.2 - voice * 0.03);
      sample += Math.sin(2 * Math.PI * frequency * 2 * time) * 0.03;
    });
    pcm[index] = Math.round(sample * swell * 0.55 * 32767);
  }
  const header = new DataView(new ArrayBuffer(44));
  const text = (offset: number, value: string) =>
    [...value].forEach((char, position) => header.setUint8(offset + position, char.charCodeAt(0)));
  text(0, 'RIFF');
  header.setUint32(4, 36 + pcm.byteLength, true);
  text(8, 'WAVEfmt ');
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true);
  header.setUint16(22, 1, true);
  header.setUint32(24, rate, true);
  header.setUint32(28, rate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  text(36, 'data');
  header.setUint32(40, pcm.byteLength, true);
  return new Blob([header, pcm], { type: 'audio/wav' });
}

function Panel({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const copy = COPY[locale];
  const sound = useSound();

  return (
    <div>
      <div className="mkb-row">
        <button
          type="button"
          className="mkb-btn"
          data-action="enter-sound"
          onClick={() => sound.setEnabled(true)}
        >
          {t('intro.withSound')}
        </button>
        <button
          type="button"
          className="mkb-btn"
          data-action="enter-silent"
          onClick={() => sound.setEnabled(false)}
        >
          {t('intro.withoutSound')}
        </button>
        <SoundToggle
          labels={{ label: t('sound.label'), mute: t('sound.mute'), unmute: t('sound.unmute') }}
        />
        <output className="mkb-readout" data-testid="sound-state">
          {copy.state}: {sound.enabled ? copy.on : copy.off}
        </output>
      </div>
      <p className="mkb-note" style={{ margin: '0 0 12px' }}>
        {copy.cues}
      </p>
      <div className="mkb-row">
        {CUE_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            className="mkb-btn"
            data-cue={name}
            onClick={() => sound.playCue(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="mkb-readout" data-testid="sound-preference">
        {copy.remembered}: {sound.preference ?? '—'}
        {sound.musicAvailable ? ` · ${copy.music}` : ''}
      </p>
      <p className="mkb-note">{copy.note}</p>
    </div>
  );
}

export default function SoundDemo({ locale }: { locale: Locale }) {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    let url: string | undefined;
    // Se genera después del primer pintado: son 350 KB de audio en memoria.
    const timer = window.setTimeout(() => {
      url = URL.createObjectURL(sampleLoop());
      setSrc(url);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  return (
    <SoundProvider music={{ src }}>
      <Panel locale={locale} />
    </SoundProvider>
  );
}

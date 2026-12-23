'use client';

import { useEffect, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { MediaFrame } from '../MediaFrame';
import type { MediaItem } from '../mediaFrame.logic';
import { getKitTranslator } from '../messages';

import { sampleArt } from './groupBArt';

import './group-b.css';

/** Datos de muestra y rótulos del tablero interno. */
const COPY: Record<
  Locale,
  {
    focalLeft: string;
    focalRight: string;
    contain: string;
    empty: string;
    video: string;
    noPoster: string;
    pip: string;
    monogram: string;
    alt: string;
    videoNote: string;
    reading: string[];
    end: string;
  }
> = {
  en: {
    focalLeft: 'Photo · cover, focal point on the left',
    focalRight: 'Same photo · focal point on the right',
    contain: 'Same photo · contain (never cropped)',
    empty: 'Empty slot → the collection’s own art',
    video: 'Video · poster, muted loop, plays only on screen',
    noPoster: 'Video without a poster → falls back to the art',
    pip: 'Picture-in-picture (cine only): scroll down',
    monogram: 'S & M',
    alt: 'Sample illustration of a landscape at sunset',
    videoNote:
      'With “minimo”, data saver or a 2G/3G connection only the poster shows, with a button to play it on purpose.',
    reading: [
      'Saturday, October 18, 2025 · 5:00 PM',
      'Hacienda Los Olivos, Valle de Bravo',
      'Ceremony in the garden, dinner under the trees.',
      'Dress code: formal, garden friendly.',
      'Please confirm before September 1.',
      'We can’t wait to celebrate with you.',
    ],
    end: 'The thumbnail lets go here.',
  },
  es: {
    focalLeft: 'Foto · cover, punto focal a la izquierda',
    focalRight: 'La misma foto · punto focal a la derecha',
    contain: 'La misma foto · contain (nunca se recorta)',
    empty: 'Espacio vacío → el arte de la colección',
    video: 'Video · póster, bucle sin audio, solo suena en pantalla',
    noPoster: 'Video sin póster → se pinta el arte',
    pip: 'Picture-in-picture (solo cine): baja con el scroll',
    monogram: 'S & M',
    alt: 'Ilustración de muestra de un paisaje al atardecer',
    videoNote:
      'En “minimo”, con ahorro de datos o en 2G/3G solo se ve el póster, con un botón para reproducirlo a propósito.',
    reading: [
      'Sábado 18 de octubre de 2025 · 5:00 p. m.',
      'Hacienda Los Olivos, Valle de Bravo',
      'Ceremonia en el jardín, cena bajo los árboles.',
      'Vestimenta: formal, apta para jardín.',
      'Confirma antes del 1 de septiembre.',
      'Nos hace mucha ilusión celebrar contigo.',
    ],
    end: 'Aquí se suelta la miniatura.',
  },
};

const WIDE = sampleArt(3, 900, 600);
const POSTER = sampleArt(2, 400, 500);

/** Un cuadro del clip de muestra: un sol que sube y baja sobre el mar. `progress` va de 0 a 1 y cierra en bucle. */
function drawClip(context: CanvasRenderingContext2D, progress: number): void {
  const { width, height } = context.canvas;
  const wave = Math.sin(progress * Math.PI * 2);
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#1a2340');
  sky.addColorStop(0.6, '#6c7a99');
  sky.addColorStop(1, '#e8846a');
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);
  context.fillStyle = '#d4b46a';
  context.beginPath();
  context.arc(width * 0.5, height * (0.5 - wave * 0.08), width * 0.16, 0, Math.PI * 2);
  context.fill();
  for (let band = 0; band < 4; band += 1) {
    context.fillStyle = `rgba(12, 18, 34, ${0.45 + band * 0.15})`;
    context.beginPath();
    context.moveTo(0, height);
    for (let x = 0; x <= width; x += 8) {
      const y =
        height * (0.62 + band * 0.09) +
        Math.sin(x / 26 + progress * Math.PI * 2 * (band % 2 ? -1 : 1) + band) * 6;
      context.lineTo(x, y);
    }
    context.lineTo(width, height);
    context.fill();
  }
}

/**
 * Graba en memoria un clip corto (un lienzo + MediaRecorder): el repositorio no
 * lleva archivos de video. Devuelve su dirección cuando está listo.
 */
function useSampleClip(): string | undefined {
  const [src, setSrc] = useState<string>();

  useEffect(() => {
    if (typeof MediaRecorder === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 400;
    const context = canvas.getContext('2d');
    if (!context || typeof canvas.captureStream !== 'function') return;
    const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((type) =>
      MediaRecorder.isTypeSupported(type),
    );
    if (!mimeType) return;

    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 800_000 });
    const chunks: Blob[] = [];
    let url: string | undefined;
    let timer: number | undefined;
    let frame = 0;
    let cancelled = false;
    const frames = 75;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      if (cancelled || chunks.length === 0) return;
      url = URL.createObjectURL(new Blob(chunks, { type: mimeType }));
      setSrc(url);
    };
    // No es una animación de la página: son los cuadros de un archivo que se graba
    // fuera de pantalla, por eso avanza con temporizadores y no con el reloj.
    const paint = () => {
      drawClip(context, frame / frames);
      frame += 1;
      if (frame > frames) {
        recorder.stop();
        return;
      }
      timer = window.setTimeout(paint, 33);
    };
    drawClip(context, 0);
    recorder.start();
    paint();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (recorder.state !== 'inactive') recorder.stop();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  return src;
}

export default function MediaFrameDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const copy = COPY[locale];
  const clip = useSampleClip();
  const labels = { play: t('media.play'), pause: t('media.pause') };
  const art = <div className="mkb-art">{copy.monogram}</div>;
  const photo = (x: number): MediaItem => ({
    kind: 'image',
    src: WIDE,
    alt: copy.alt,
    width: 900,
    height: 600,
    focal: { x, y: 0.5 },
  });
  const video: MediaItem | undefined = clip
    ? { kind: 'video', src: clip, poster: POSTER, alt: copy.alt, width: 320, height: 400 }
    : undefined;

  return (
    <div>
      <div className="mkb-grid">
        <div className="mkb-card" data-card="focal-left">
          <h3>{copy.focalLeft}</h3>
          <MediaFrame
            media={photo(0.12)}
            fallback={art}
            aspect="4:5"
            sample
            sampleLabel={t('media.sample')}
          />
        </div>
        <div className="mkb-card" data-card="focal-right">
          <h3>{copy.focalRight}</h3>
          <MediaFrame media={photo(0.9)} fallback={art} aspect="4:5" />
        </div>
        <div className="mkb-card" data-card="contain">
          <h3>{copy.contain}</h3>
          <MediaFrame media={photo(0.5)} fallback={art} aspect="4:5" fit="contain" />
        </div>
        <div className="mkb-card" data-card="empty">
          <h3>{copy.empty}</h3>
          <MediaFrame fallback={art} aspect="4:5" />
        </div>
        <div className="mkb-card" data-card="video">
          <h3>{copy.video}</h3>
          <MediaFrame
            media={video}
            fallback={art}
            aspect="4:5"
            labels={labels}
            sample
            sampleLabel={t('media.sample')}
          />
          <p className="mkb-note">{copy.videoNote}</p>
        </div>
        <div className="mkb-card" data-card="no-poster">
          <h3>{copy.noPoster}</h3>
          <MediaFrame
            media={clip ? { kind: 'video', src: clip } : undefined}
            fallback={art}
            aspect="4:5"
            labels={labels}
          />
        </div>
      </div>

      <h3 style={{ margin: '48px 0 12px', fontSize: '0.85rem' }}>{copy.pip}</h3>
      <div style={{ maxWidth: 440, margin: '0 auto' }} data-card="pip">
        <MediaFrame
          media={video ?? { kind: 'image', src: POSTER, alt: copy.alt, width: 400, height: 500 }}
          fallback={art}
          aspect="4:5"
          variant="pip"
          pip={{ until: '#mkb-pip-end' }}
          labels={labels}
        />
      </div>
      <div id="mkb-pip-end" style={{ maxWidth: 440, margin: '0 auto', padding: '24px 0' }}>
        {copy.reading.map((line) => (
          <p key={line} style={{ margin: '0 0 28vh', fontSize: '1.2rem' }}>
            {line}
          </p>
        ))}
      </div>
      <div className="mkb-spacer">{copy.end}</div>
    </div>
  );
}

'use client';

import { useEffect, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { FrameSequence } from '../FrameSequence';
import { useMotionLevel } from '../MotionLevel';

import './group-b.css';

/** Rótulos del tablero interno. */
const COPY: Record<
  Locale,
  {
    alt: string;
    cross: string;
    pin: string;
    above: string;
    below: string;
    still: string;
    drawing: string;
  }
> = {
  en: {
    alt: 'Sample illustration: a flower opening',
    cross: 'While crossing the screen',
    pin: 'Pinned',
    above: 'Scroll down: the flower opens frame by frame.',
    below: 'End of the sequence.',
    still: 'At this level only the still image shows (here, the last frame).',
    drawing: 'Drawing the 40 sample frames in the browser…',
  },
  es: {
    alt: 'Ilustración de muestra: una flor que se abre',
    cross: 'Mientras cruza la pantalla',
    pin: 'Fijada',
    above: 'Baja con el scroll: la flor se abre cuadro a cuadro.',
    below: 'Fin de la secuencia.',
    still: 'En este nivel solo se ve la imagen fija (aquí, el último cuadro).',
    drawing: 'Dibujando los 40 cuadros de muestra en el navegador…',
  },
};

const FRAME_COUNT = 40;
const WIDTH = 480;
const HEIGHT = 600;
const TAU = Math.PI * 2;

const smooth = (value: number) => value * value * (3 - 2 * value);

function petalRing(
  context: CanvasRenderingContext2D,
  petals: number,
  open: number,
  length: number,
  color: string,
  offset: number,
): void {
  context.fillStyle = color;
  for (let petal = 0; petal < petals; petal += 1) {
    // Cerrada, todos los pétalos apuntan hacia arriba; abierta, se reparten en círculo.
    const spread = (petal / petals) * TAU + offset;
    const angle = (spread > Math.PI ? spread - TAU : spread) * open;
    const width = length * (0.26 + 0.3 * open);
    context.save();
    context.rotate(angle);
    context.beginPath();
    context.moveTo(0, 0);
    context.bezierCurveTo(width, -length * 0.35, width * 0.8, -length * 0.9, 0, -length);
    context.bezierCurveTo(-width * 0.8, -length * 0.9, -width, -length * 0.35, 0, 0);
    context.fill();
    context.restore();
  }
}

/** Un cuadro de la flor de muestra. `progress`: 0 es el botón cerrado y 1 la flor abierta. */
function drawFlower(context: CanvasRenderingContext2D, progress: number): void {
  const open = smooth(progress);
  const background = context.createLinearGradient(0, 0, 0, HEIGHT);
  background.addColorStop(0, '#fbf3ee');
  background.addColorStop(1, '#f4e1da');
  context.fillStyle = background;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const centerX = WIDTH / 2;
  const centerY = HEIGHT * (0.5 - 0.04 * open);
  context.strokeStyle = '#7c8f7a';
  context.lineWidth = 6;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(centerX, centerY);
  context.quadraticCurveTo(centerX - 30, HEIGHT * 0.8, centerX + 10, HEIGHT);
  context.stroke();

  context.save();
  context.translate(centerX, centerY);
  const reach = HEIGHT * (0.16 + 0.14 * open);
  petalRing(context, 9, open, reach, '#e8b4a6', 0);
  petalRing(context, 7, open, reach * 0.78, '#d98f7c', TAU / 14);
  petalRing(context, 5, open, reach * 0.52, '#c96a4f', TAU / 10);
  const heart = Math.max(0, (progress - 0.55) / 0.45);
  if (heart > 0) {
    context.fillStyle = '#d4b46a';
    context.beginPath();
    context.arc(0, 0, reach * 0.16 * smooth(heart), 0, TAU);
    context.fill();
  }
  context.restore();
}

/**
 * Dibuja los cuadros de muestra en un lienzo y los guarda en memoria (blob
 * URLs): el repositorio no lleva imágenes. Devuelve la lista cuando está completa.
 */
function useSampleFrames(): { frames: string[] | null; poster: string | undefined } {
  const [result, setResult] = useState<{ frames: string[] | null; poster: string | undefined }>({
    frames: null,
    poster: undefined,
  });

  useEffect(() => {
    const canvas = document.createElement('canvas');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) return;
    let cancelled = false;
    const urls: string[] = [];

    const render = async () => {
      drawFlower(context, 0);
      const poster = canvas.toDataURL('image/webp', 0.8);
      if (!cancelled) setResult({ frames: null, poster });
      for (let index = 0; index < FRAME_COUNT; index += 1) {
        drawFlower(context, index / (FRAME_COUNT - 1));
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/webp', 0.82),
        );
        if (cancelled) return;
        if (blob) urls.push(URL.createObjectURL(blob));
      }
      if (!cancelled) setResult({ frames: [...urls], poster });
    };
    void render();

    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  return result;
}

export default function FrameSequenceDemo({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const level = useMotionLevel();
  const { frames, poster } = useSampleFrames();
  const [pin, setPin] = useState(false);

  return (
    <div>
      <div className="mkb-row" role="group">
        <button
          type="button"
          className="mkb-btn"
          data-mode="cross"
          aria-pressed={!pin}
          onClick={() => setPin(false)}
        >
          {copy.cross}
        </button>
        <button
          type="button"
          className="mkb-btn"
          data-mode="pin"
          aria-pressed={pin}
          onClick={() => setPin(true)}
        >
          {copy.pin}
        </button>
      </div>
      <p className="mkb-note" style={{ margin: '0 0 40vh' }} data-testid="frames-note">
        {frames ? (level === 'minimo' ? copy.still : copy.above) : copy.drawing}
      </p>
      {frames ? (
        <div style={pin ? undefined : { maxWidth: 420, margin: '0 auto' }}>
          <FrameSequence
            key={pin ? 'pin' : 'cross'}
            frames={frames}
            count={frames.length}
            poster={poster}
            alt={copy.alt}
            aspect="4:5"
            fit={pin ? 'contain' : 'cover'}
            pin={pin}
            staticFrame="end"
          />
        </div>
      ) : null}
      <div className="mkb-spacer">{copy.below}</div>
    </div>
  );
}

'use client';

import { useRef, type KeyboardEvent, type PointerEvent } from 'react';

export interface Focal {
  x: number;
  y: number;
}

interface FocalPickerProps {
  /** Dirección pintable de la foto (o del póster del video). */
  src: string;
  /** `true` si `src` es un video sin póster: se pinta su primer cuadro. */
  video?: boolean;
  alt: string;
  focal: Focal | undefined;
  onChange: (focal: Focal) => void;
  /** Nombre accesible del marcador. */
  label: string;
  /** Texto del valor para lectores de pantalla; recibe porcentajes enteros. */
  valueText: (x: number, y: number) => string;
  /** `id` de la ayuda que explica cómo se usa. */
  describedBy?: string;
  testId?: string;
}

const CENTER: Focal = { x: 0.5, y: 0.5 };
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const round = (value: number) => Math.round(clamp(value) * 1000) / 1000;

/** Paso de las flechas: 2 % (10 % con Mayúsculas). */
export const FOCAL_STEP = 0.02;
export const FOCAL_BIG_STEP = 0.1;

/**
 * Foto con un marcador que se mueve tocando, arrastrando o con las flechas:
 * marca el punto que el recorte nunca debe dejar fuera (0–1 en cada eje).
 */
export function FocalPicker({
  src,
  video = false,
  alt,
  focal,
  onChange,
  label,
  valueText,
  describedBy,
  testId,
}: FocalPickerProps) {
  const point = focal ?? CENTER;
  const pressed = useRef(false);

  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return;
    onChange({
      x: round((event.clientX - box.left) / box.width),
      y: round((event.clientY - box.top) / box.height),
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    const step = event.shiftKey ? FOCAL_BIG_STEP : FOCAL_STEP;
    const moves: Record<string, Focal> = {
      ArrowLeft: { x: point.x - step, y: point.y },
      ArrowRight: { x: point.x + step, y: point.y },
      ArrowUp: { x: point.x, y: point.y - step },
      ArrowDown: { x: point.x, y: point.y + step },
      Home: CENTER,
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    onChange({ x: round(next.x), y: round(next.y) });
  };

  const x = Math.round(point.x * 100);
  const y = Math.round(point.y * 100);
  const mediaClass = 'pointer-events-none block max-h-52 w-auto max-w-full select-none';

  return (
    <div
      data-testid={testId}
      onPointerDown={(event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        pressed.current = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        fromPointer(event);
      }}
      onPointerMove={(event) => {
        if (pressed.current) fromPointer(event);
      }}
      onPointerUp={() => {
        pressed.current = false;
      }}
      onPointerCancel={() => {
        pressed.current = false;
      }}
      className="bg-ink-3 relative inline-block max-w-full cursor-crosshair touch-none overflow-hidden rounded-xl align-top"
    >
      {video ? (
        <video
          src={src}
          muted
          playsInline
          preload="metadata"
          aria-label={alt}
          className={mediaClass}
        />
      ) : (
        // La foto vive en el navegador (`blob:`): no pasa por el optimizador de imágenes.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} draggable={false} className={mediaClass} />
      )}
      <span
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-describedby={describedBy}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={x}
        aria-valuetext={valueText(x, y)}
        onKeyDown={onKeyDown}
        data-testid={testId ? `${testId}-marker` : undefined}
        className="absolute flex size-11 -translate-x-1/2 -translate-y-1/2 cursor-grab items-center justify-center rounded-full"
        style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
      >
        <span className="border-paper flex size-6 items-center justify-center rounded-full border-2 bg-black/25 shadow-[0_0_0_1.5px_rgb(0_0_0/0.65),inset_0_0_0_1.5px_rgb(0_0_0/0.45)]">
          <span className="bg-paper size-1.5 rounded-full shadow-[0_0_0_1px_rgb(0_0_0/0.6)]" />
        </span>
      </span>
    </div>
  );
}

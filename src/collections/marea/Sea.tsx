'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

import { onVisibleTick } from '../_runtime/motion-kit/clock';
import { dprCap } from '../_runtime/motion-kit/levels';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';

import { crestSecond, nextPrint, ripple, swash, type Print } from './tide';

/**
 * El mar de Marea: un lienzo 2D con el agua en capas, su espuma, la arena
 * mojada que deja y, si `interactive`, las huellas del dedo que la ola borra.
 *
 * - Va detrás del texto, ocupa a su antepasado posicionado y no recibe toques:
 *   las huellas se escuchan en ese antepasado.
 * - Solo dibuja mientras está en pantalla (`onVisibleTick`), con el
 *   `devicePixelRatio` limitado por nivel. En `minimo` no se monta nada: queda
 *   el mar quieto en SVG (`Shoreline`).
 * - Los colores salen de la paleta: los lee del propio lienzo (`color`,
 *   `outline-color`, `text-decoration-color`, `caret-color` en `theme.css`).
 */

export interface SeaHandle {
  /** La ola arranca desde arriba y se retira (enlaza con el final de la apertura). */
  recede: () => void;
}

interface SeaProps {
  /** Hasta dónde sube la ola, como fracción del alto. */
  reach?: number;
  /** El dedo (o el cursor) deja huellas en la arena. */
  interactive?: boolean;
  ref?: Ref<SeaHandle>;
}

const MAX_PRINTS = 64;
/** Segundos que tarda en deshacerse una huella alcanzada por el agua. */
const WASH_SECONDS = 0.7;

export function Sea({ reach = 0.3, interactive = false, ref }: SeaProps) {
  const level = useMotionLevel();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const offsetRef = useRef<number | null>(null);
  const clockRef = useRef(0);

  useImperativeHandle(
    ref,
    () => ({
      recede: () => {
        offsetRef.current = null;
      },
    }),
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !host || !ctx || level === 'minimo') return;

    const cine = level === 'cine';
    const period = cine ? 9 : 12;
    const step = cine ? 10 : 16;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let wet = 0;
    let frames = 0;
    let colors = { sea: '', deep: '', foam: '', ink: '' };
    const prints: Print[] = [];

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      ratio = dprCap(level, window.devicePixelRatio);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    };
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    resize();

    const readColors = () => {
      const style = window.getComputedStyle(canvas);
      colors = {
        sea: style.color,
        deep: style.outlineColor,
        foam: style.textDecorationColor,
        ink: style.caretColor,
      };
    };

    /** Altura (px) del borde del agua en `x` para una subida `rise` (0 a 1). */
    const edgeAt = (x: number, rise: number, seconds: number, seed: number) =>
      height * (1 - reach * rise) +
      (x / width - 0.5) * height * 0.05 +
      ripple(x / Math.max(width, 1), seconds * 0.6, seed) * (8 + 12 * rise) +
      // En reposo el agua apenas asoma al pie del lienzo.
      (1 - rise) * -14;

    const trace = (rise: number, seconds: number, seed: number) => {
      ctx.beginPath();
      ctx.moveTo(0, edgeAt(0, rise, seconds, seed));
      for (let x = step; x < width + step; x += step) ctx.lineTo(x, edgeAt(x, rise, seconds, seed));
    };
    const sheet = (rise: number, seconds: number, seed: number, color: string, alpha: number) => {
      trace(rise, seconds, seed);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fill();
    };

    const drawPrint = (print: Print, alpha: number) => {
      ctx.save();
      ctx.translate(print.x, print.y);
      ctx.rotate(print.angle + Math.PI / 2);
      ctx.scale(1.25, 1.25);
      // Primero el brillo del borde y encima la sombra: se lee como un hueco en la arena.
      for (const [dx, color, strength] of [
        [1.2, colors.foam, 0.55],
        [0, colors.ink, 0.3],
      ] as const) {
        ctx.globalAlpha = alpha * strength;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(dx, dx - 3, 5, 8.5, 0, 0, Math.PI * 2);
        ctx.ellipse(dx + print.side * 0.6, dx + 9.5, 3.6, 4.2, 0, 0, Math.PI * 2);
        for (let toe = 0; toe < 4; toe += 1) {
          const tx = dx + (toe - 1.5) * 2.7 * print.side * -1;
          ctx.moveTo(tx + 1.4, dx - 13.5 + Math.abs(toe - 1) * 0.9);
          ctx.arc(tx, dx - 13.5 + Math.abs(toe - 1) * 0.9, 1.4, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.restore();
    };

    const stopTick = onVisibleTick(canvas, (_time, deltaMs) => {
      if (width === 0 || height === 0) return;
      clockRef.current += Math.min(deltaMs, 100) / 1000;
      const now = clockRef.current;
      // Al despertar (o tras la apertura) la ola empieza arriba y se retira.
      offsetRef.current ??= now - crestSecond(period);
      const seconds = now - offsetRef.current;
      if (frames % 90 === 0) readColors();
      frames += 1;

      const rise = swash(seconds, period);
      wet = Math.max(rise, wet - (Math.min(deltaMs, 100) / 1000) * 0.045);

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Arena mojada: lo que el agua alcanzó y todavía no seca.
      sheet(wet, 0, 3, colors.ink, 0.07);

      // Huellas: debajo del agua.
      for (let index = prints.length - 1; index >= 0; index -= 1) {
        const print = prints[index];
        if (!print) continue;
        if (!print.washed && print.y > edgeAt(print.x, rise, seconds, 0) - 4) print.washed = now;
        const life = print.washed ? 1 - (now - print.washed) / WASH_SECONDS : 1;
        if (life <= 0) prints.splice(index, 1);
        else drawPrint(print, life);
      }

      // El agua, del fondo al frente: la lámina de enfrente es la que más sube.
      if (cine) sheet(rise * 0.52, seconds + 2, 2, colors.deep, 0.34);
      sheet(rise * 0.8, seconds + 1, 1, colors.sea, 0.3);
      sheet(rise, seconds, 0, colors.sea, 0.22);

      // Espuma: el borde vivo y la línea que deja donde llegó.
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = colors.foam;
      trace(rise, seconds, 0);
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = 2 + 3.5 * rise;
      ctx.stroke();
      if (cine) {
        ctx.save();
        ctx.translate(0, 9 + 6 * rise);
        trace(rise, seconds - 0.25, 0);
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 5;
        ctx.setLineDash([2, 13, 7, 9]);
        ctx.lineDashOffset = seconds * 7;
        ctx.stroke();
        ctx.restore();
        trace(rise * 0.8, seconds + 1, 1);
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      if (wet - rise > 0.02) {
        trace(wet, 0, 3);
        ctx.globalAlpha = Math.max(0, 0.5 - (wet - rise) * 0.9);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });

    // Huellas: el cursor en escritorio; en celular, el dedo (también mientras hace scroll).
    const walk = (clientX: number, clientY: number) => {
      const box = canvas.getBoundingClientRect();
      const x = clientX - box.left;
      const y = clientY - box.top;
      if (x < 0 || y < 0 || x > box.width || y > box.height) return;
      const print = nextPrint(prints[prints.length - 1], x, y);
      if (!print) return;
      prints.push(print);
      if (prints.length > MAX_PRINTS) prints.shift();
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') walk(event.clientX, event.clientY);
    };
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) walk(touch.clientX, touch.clientY);
    };
    if (interactive) {
      host.addEventListener('pointermove', onPointer, { passive: true });
      host.addEventListener('touchstart', onTouch, { passive: true });
      host.addEventListener('touchmove', onTouch, { passive: true });
    }

    return () => {
      stopTick();
      sizes.disconnect();
      host.removeEventListener('pointermove', onPointer);
      host.removeEventListener('touchstart', onTouch);
      host.removeEventListener('touchmove', onTouch);
    };
  }, [level, reach, interactive]);

  if (level === 'minimo') return null;
  return <canvas ref={canvasRef} className="mr-sea" aria-hidden="true" />;
}

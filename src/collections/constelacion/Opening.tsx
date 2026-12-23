'use client';

import { useEffect, useRef } from 'react';

import { onTick } from '../_runtime/motion-kit/clock';
import { ease, progressIn } from '../_runtime/motion-kit/easings';
import { dprCap, type MotionLevel } from '../_runtime/motion-kit/levels';
import { createRandom, shapePointBudget } from '../_runtime/motion-kit/particles.logic';

import { constellationFrom, stepDust, strokeUpTo, type Point } from './stars';

/**
 * Apertura de Constelación: el polvo de estrellas se reorganiza hasta formar
 * los nombres (brilla más cuanto más rápido viaja) y, sobre ellos, la
 * constelación se une línea a línea.
 *
 * Vive dentro de `Intro` y solo se monta durante la apertura. El avance (0–1)
 * lo lee de `--mk-intro-progress`, que escribe `Intro`. Si el lienzo o el
 * muestreo fallan, el polvo simplemente flota y la apertura termina igual.
 */
interface OpeningProps {
  /** Renglones a dibujar: un nombre por renglón. */
  lines: string[];
  /** Elemento del que se copia la tipografía (los nombres de la portada). */
  fontFrom: () => HTMLElement | null;
  level: MotionLevel;
}

const MOBILE_QUERY = '(max-width: 767px), (pointer: coarse)';

export function Opening({ lines, fontFrom, level }: OpeningProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const text = lines.join('\n');

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    const host = canvas?.closest<HTMLElement>('.mk-intro');
    if (!canvas || !context || !host) return;

    const isMobile = window.matchMedia(MOBILE_QUERY).matches;
    const budget = Math.min(shapePointBudget(level, isMobile), isMobile ? 2600 : 4200);
    const count = level === 'cine' ? budget : Math.min(budget, 700);
    // Con menos puntos, cada uno se pinta un poco más grande.
    const dot = level === 'cine' && isMobile ? 1.2 : 1.7;
    const dpr = dprCap(level, window.devicePixelRatio || 1);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const style = getComputedStyle(host);
    const paper = style.getPropertyValue('--co-paper').trim() || '#f2eee6';
    const glow = style.getPropertyValue('--co-glow').trim() || '#d4b46a';

    // El polvo empieza repartido por toda la pantalla, como el cielo.
    const random = createRandom(count + 17);
    const position = new Float32Array(count * 2);
    const velocity = new Float32Array(count * 2);
    const target = new Float32Array(count * 2);
    for (let index = 0; index < count; index += 1) {
      position[index * 2] = random() * width;
      position[index * 2 + 1] = random() * height;
      velocity[index * 2] = (random() - 0.5) * 40;
      velocity[index * 2 + 1] = (random() - 0.5) * 40;
    }
    target.set(position);

    let strokes: Point[][] = [];
    let ready = false;
    let cancelled = false;

    // Los lugares de cada punto salen de dibujar los nombres con su tipografía.
    void (async () => {
      const source = fontFrom();
      const fontStyle = source ? getComputedStyle(source) : undefined;
      const fontFamily = fontStyle?.fontFamily || 'serif';
      // Más peso que en la portada: los trazos finos se perderían en el polvo.
      const fontWeight = String(Math.max(600, Number(fontStyle?.fontWeight) || 400));
      const { sampleShape } = await import('../_runtime/motion-kit/particles.shape');
      try {
        await Promise.race([
          document.fonts.load(`${fontWeight} 64px ${fontFamily}`),
          new Promise((resolve) => window.setTimeout(resolve, 500)),
        ]);
      } catch {
        // Sin la fuente, se dibuja con la de respaldo.
      }
      if (cancelled) return;
      const shape = sampleShape({ text, fontFamily, fontWeight }, count);
      const found = shape.points.length / 2;
      if (found < 8) return;
      // La figura cabe en el ancho y en poco más de un tercio del alto.
      const boxWidth = Math.min(width * 0.86, height * 0.4 * shape.aspect, 980);
      const boxHeight = boxWidth / shape.aspect;
      const left = (width - boxWidth) / 2;
      const top = height * 0.44 - boxHeight / 2;
      for (let index = 0; index < count; index += 1) {
        const from = (index % found) * 2;
        target[index * 2] = left + (shape.points[from] as number) * boxWidth;
        target[index * 2 + 1] = top + (shape.points[from + 1] as number) * boxHeight;
      }
      const rows = text.split('\n').length;
      const perRow = Math.max(5, Math.min(11, Math.round(8 * Math.min(1.4, shape.aspect / rows))));
      strokes = constellationFrom(shape.points, rows, perRow).map((stroke) =>
        stroke.map(([x, y]): Point => [left + x * boxWidth, top + y * boxHeight]),
      );
      ready = true;
    })();

    const stop = onTick((_time, deltaMs) => {
      const progress = Number(host.style.getPropertyValue('--mk-intro-progress')) || 0;
      const dt = Math.min(deltaMs, 50) / 1000;
      // Hasta que los lugares están listos, el polvo flota; luego viaja a su sitio.
      const pull = ready ? ease.expo(progressIn(progress, 0.05, 0.44)) : 0;
      const energy = stepDust(position, velocity, target, pull, ready ? 3.4 : 0.4, dt);
      const fade = 1 - progressIn(progress, 0.9, 1);

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      // Polvo: los puntos rápidos se pintan otra vez, más grandes y dorados.
      context.fillStyle = paper;
      context.globalAlpha = (0.5 + pull * 0.35) * fade;
      for (let index = 0; index < count; index += 1) {
        context.fillRect(
          (position[index * 2] as number) - dot / 2,
          (position[index * 2 + 1] as number) - dot / 2,
          dot,
          dot,
        );
      }
      if (energy > 6) {
        context.fillStyle = glow;
        context.globalAlpha = Math.min(0.85, energy / 120) * fade;
        for (let index = 0; index < count; index += 3) {
          const speed =
            Math.abs(velocity[index * 2] as number) + Math.abs(velocity[index * 2 + 1] as number);
          if (speed < 60) continue;
          context.fillRect(
            (position[index * 2] as number) - 1.1,
            (position[index * 2 + 1] as number) - 1.1,
            2.2,
            2.2,
          );
        }
      }

      // La constelación: cada trazo se une a su turno, estrella por estrella.
      if (ready && strokes.length > 0) {
        context.strokeStyle = glow;
        context.fillStyle = glow;
        context.lineWidth = 1;
        context.lineJoin = 'round';
        strokes.forEach((stroke, index) => {
          const start = 0.42 + (index / strokes.length) * 0.42;
          const drawn = strokeUpTo(
            stroke,
            progressIn(progress, start, start + 0.42 / strokes.length),
          );
          if (drawn.length === 0) return;
          context.globalAlpha = 0.85 * fade;
          context.beginPath();
          drawn.forEach(([x, y], point) =>
            point === 0 ? context.moveTo(x, y) : context.lineTo(x, y),
          );
          context.stroke();
          // Las estrellas ya alcanzadas quedan encendidas, con su destello.
          const reached = drawn.length < stroke.length ? drawn.length - 1 : drawn.length;
          for (let point = 0; point < reached; point += 1) {
            const [x, y] = drawn[point] as Point;
            context.globalAlpha = fade;
            context.beginPath();
            context.arc(x, y, 2.6, 0, Math.PI * 2);
            context.fill();
            context.globalAlpha = 0.45 * fade;
            context.fillRect(x - 9, y - 0.5, 18, 1);
            context.fillRect(x - 0.5, y - 9, 1, 18);
          }
        });
      }
      context.globalAlpha = 1;
    });

    return () => {
      cancelled = true;
      stop();
    };
  }, [text, fontFrom, level]);

  return <canvas ref={canvasRef} className="co-opening" />;
}

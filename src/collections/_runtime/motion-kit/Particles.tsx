'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

import type { MotionLevel } from '../../_contract/motion-level';

import { onTick, whileVisible } from './clock';
import { detectMobile, pixelRatioFor } from './level';
import { useLevel } from './MotionLevel';
import {
  createBurst,
  createParticle,
  PARTICLE_VARIANTS,
  particleBudget,
  pruneDead,
  stepParticle,
  type Particle,
  type ParticleVariant,
  type Pointer,
} from './particles.logic';

import './motion-kit.css';

export interface ParticlesHandle {
  /**
   * Estallido de confeti en un punto del lienzo (px desde su esquina). Sin
   * coordenadas sale del centro. En `minimo` no hace nada.
   */
  burst: (x?: number, y?: number, count?: number) => void;
}

interface ParticlesProps {
  ref?: Ref<ParticlesHandle>;
  variant: ParticleVariant;
  /**
   * Colores de la paleta. Si faltan, se leen de la variable CSS
   * `--mk-particle-colors` (lista separada por comas) y, si tampoco está, del
   * color del texto.
   */
  colors?: readonly string[];
  /** Multiplica la densidad de la variante. El presupuesto sigue mandando. */
  density?: number;
  /** Reacciona al dedo o al cursor. Por defecto `true`. */
  interactive?: boolean;
  level?: MotionLevel;
  className?: string;
}

function drawParticle(
  context: CanvasRenderingContext2D,
  variant: ParticleVariant,
  particle: Particle,
  glow: boolean,
) {
  const { x, y, size } = particle;
  context.globalAlpha = particle.alpha;
  switch (variant) {
    case 'petals':
      context.save();
      context.translate(x, y);
      context.rotate(particle.rotation);
      context.beginPath();
      context.ellipse(0, 0, size, size * 0.55, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
      break;
    case 'confetti':
      context.save();
      context.translate(x, y);
      context.rotate(particle.rotation);
      // El ancho "gira" para que parezca papel que da vueltas.
      context.fillRect(-size / 2, -size / 4, size * Math.cos(particle.rotation * 2), size / 2);
      context.restore();
      break;
    case 'bubbles':
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.stroke();
      break;
    case 'fireflies':
      if (glow) {
        // Halo barato: un círculo grande casi transparente, sin `filter` ni sombras.
        context.globalAlpha = particle.alpha * 0.18;
        context.beginPath();
        context.arc(x, y, size * 4, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = particle.alpha;
      }
      context.beginPath();
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
      break;
    case 'stars':
      context.fillRect(x - size / 2, y - size / 2, size, size);
      break;
  }
}

/**
 * Lienzo de partículas: pétalos, luciérnagas, estrellas, confeti o burbujas.
 *
 * Ocupa todo su contenedor (que debe tener `position: relative`), es puro
 * adorno (`aria-hidden`) y no intercepta toques. Respeta el presupuesto
 * (≤ 300 en móvil), limita `devicePixelRatio`, y se pausa fuera de pantalla o
 * con la pestaña oculta. En `minimo` no se pinta.
 */
export function Particles({
  ref,
  variant,
  colors,
  density = 1,
  interactive = true,
  level: levelProp,
  className,
}: ParticlesProps) {
  const level = useLevel(levelProp);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<ParticlesHandle['burst']>(() => {});
  const colorKey = colors?.join('|') ?? '';

  useImperativeHandle(ref, () => ({ burst: (x, y, count) => burstRef.current(x, y, count) }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    // Sin contexto (navegador viejo, pruebas) no hay partículas, y no pasa nada.
    if (!canvas || !context || level === 'minimo') return;

    const config = PARTICLE_VARIANTS[variant];
    const mobile = detectMobile();
    const fromCss = getComputedStyle(canvas).getPropertyValue('--mk-particle-colors');
    const palette = (colorKey ? colorKey.split('|') : fromCss.split(','))
      .map((color) => color.trim())
      .filter(Boolean);
    if (palette.length === 0) palette.push(getComputedStyle(canvas).color || '#fff');

    let width = 0;
    let height = 0;
    const particles: Particle[] = [];
    let bursts: Particle[] = [];
    let pointer: Pointer | null = null;

    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const ratio = pixelRatioFor(level, window.devicePixelRatio);
      width = box.width;
      height = box.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const budget = particleBudget({ variant, width, height, level, mobile, density });
      const bounds = { width, height };
      while (particles.length < budget) {
        particles.push(createParticle(variant, bounds, Math.random, palette.length));
      }
      particles.length = budget;
    };

    const frame = (time: number, deltaMs: number) => {
      const bounds = { width, height };
      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;
      const paint = (list: Particle[], kind: ParticleVariant) => {
        for (const particle of list) {
          stepParticle(particle, PARTICLE_VARIANTS[kind], deltaMs, bounds, pointer, time);
          const color = palette[particle.color] ?? palette[0] ?? '#fff';
          context.fillStyle = color;
          context.strokeStyle = color;
          drawParticle(context, kind, particle, level === 'cine');
        }
      };
      paint(particles, variant);
      if (bursts.length > 0) {
        paint(bursts, 'confetti');
        bursts = pruneDead(bursts);
      }
      context.globalAlpha = 1;
    };

    burstRef.current = (x = width / 2, y = height / 2, count = 60) => {
      const room = (mobile ? 120 : 240) - bursts.length;
      const amount = Math.min(level === 'suave' ? count / 2 : count, room);
      bursts.push(...createBurst({ x, y }, amount, Math.random, palette.length));
    };

    const onPointer = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      const reach = config.pointerRadius;
      pointer =
        x > -reach && x < width + reach && y > -reach && y < height + reach ? { x, y } : null;
    };
    const clearPointer = () => {
      pointer = null;
    };

    resize();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : undefined;
    observer?.observe(canvas);
    if (interactive) {
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('pointerdown', onPointer, { passive: true });
      window.addEventListener('pointerup', clearPointer, { passive: true });
      window.addEventListener('pointercancel', clearPointer, { passive: true });
    }
    let stopClock: (() => void) | undefined;
    const stopWatching = whileVisible(canvas, (visible) => {
      stopClock?.();
      stopClock = visible ? onTick(frame) : undefined;
    });

    return () => {
      stopWatching();
      stopClock?.();
      observer?.disconnect();
      burstRef.current = () => {};
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('pointerup', clearPointer);
      window.removeEventListener('pointercancel', clearPointer);
    };
  }, [variant, colorKey, density, interactive, level]);

  if (level === 'minimo') return null;
  return (
    <canvas
      ref={canvasRef}
      className={className ? `mk-particles ${className}` : 'mk-particles'}
      aria-hidden="true"
      data-mk-level={level}
      data-variant={variant}
    />
  );
}

'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

import { onVisibleTick } from './clock';
import { dprCap, particleCount, type MotionLevel } from './levels';
import { useMotionLevel } from './MotionLevel';
import { createPainter, resolveColors } from './particles.draw';
import {
  burstBudget,
  createField,
  emitBurst,
  POINTER_RADIUS,
  pushFrom,
  resizeField,
  setShape,
  shapePointBudget,
  stepField,
  trimDust,
  type ParticleField,
  type ParticleKind,
  type PointerState,
  type ShapeLayout,
  type ShapeSample,
} from './particles.logic';

import './Particles.css';

/**
 * Particles · lienzo 2D de partículas con presupuesto.
 *
 * Cómo se usa desde una colección: ponlo dentro de un contenedor con
 * `position: relative` (lo cubre entero y no estorba a los toques).
 *
 * ```tsx
 * const particles = useRef<ParticlesHandle>(null);
 * <section style={{ position: 'relative' }}>
 *   <Particles ref={particles} kind="petals" count={160} colors={[palette.accent, palette.soft]} interactive />
 *   …
 * </section>
 * // Al confirmar asistencia:
 * particles.current?.burst(0.5, 0.6);
 * // Para formar el monograma (y soltarlo con `null`):
 * const { sampleShape } = await import('…/motion-kit/particles.shape');
 * particles.current?.formShape(sampleShape({ text: 'S & M' }, 3000));
 * ```
 *
 * Niveles: `cine` pinta hasta 300 partículas en móvil (600 en escritorio) y
 * hasta 3,000 puntos al formar una figura; `suave` pinta un tercio y solo
 * reacciona al toque (no sigue al dedo); `minimo` no monta el lienzo.
 * Se pausa solo fuera de pantalla y con la pestaña oculta.
 */
export interface ParticlesHandle {
  /** Ráfaga desde un punto del lienzo, en fracciones (0–1). Por defecto, el centro. */
  burst: (x?: number, y?: number) => void;
  /** Las partículas viajan a formar la figura; con `null` se dispersan y vuelven a lo suyo. */
  formShape: (shape: ShapeSample | null, layout?: ShapeLayout) => void;
}

export interface ParticlesProps {
  kind: ParticleKind;
  /** Partículas deseadas; el nivel y el tamaño de pantalla deciden cuántas se pintan. */
  count?: number;
  /** Colores CSS. Admite `var(--color)` y `currentColor` (se leen del lienzo al montar). */
  colors: readonly string[];
  /** Huyen del dedo o del cursor y vuelven. */
  interactive?: boolean;
  className?: string;
  /** Fuerza el nivel en lugar de leerlo del contexto. */
  level?: MotionLevel;
  ref?: Ref<ParticlesHandle>;
}

interface Engine extends ParticlesHandle {
  destroy: () => void;
}

const MOBILE_QUERY = '(max-width: 767px), (pointer: coarse)';

function createEngine(
  canvas: HTMLCanvasElement,
  options: {
    kind: ParticleKind;
    count: number;
    colors: readonly string[];
    interactive: boolean;
    level: MotionLevel;
  },
): Engine | null {
  const context = canvas.getContext('2d');
  if (!context) return null;

  const { kind, level } = options;
  const isMobile = window.matchMedia(MOBILE_QUERY).matches;
  const ambient = particleCount(level, options.count, isMobile);
  const colors = resolveColors(canvas, options.colors);
  const paint = createPainter(context, kind, colors);
  const dpr = dprCap(level, window.devicePixelRatio || 1);

  let field: ParticleField | undefined;
  const fit = (width: number, height: number) => {
    if (width < 1 || height < 1) return;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (field) {
      resizeField(field, width, height);
      return;
    }
    field = createField({
      kind,
      width,
      height,
      ambient,
      burst: burstBudget(level, ambient, isMobile),
      dust: shapePointBudget(level, isMobile),
      colors: colors.length,
    });
  };

  const bounds = canvas.getBoundingClientRect();
  fit(bounds.width, bounds.height);
  const resizer = new ResizeObserver((entries) => {
    const box = entries[entries.length - 1]?.contentRect;
    if (box) fit(box.width, box.height);
  });
  resizer.observe(canvas);

  // El dedo o el cursor se escuchan en la ventana: el lienzo no recibe toques.
  const pointer: PointerState = { x: 0, y: 0, active: false };
  let clientX = 0;
  let clientY = 0;
  let tracking = false;
  const follow = options.interactive && level === 'cine';

  const onMove = (event: PointerEvent) => {
    clientX = event.clientX;
    clientY = event.clientY;
    tracking = true;
  };
  const onRelease = (event: PointerEvent) => {
    // El dedo deja de empujar al levantarse; el cursor sigue ahí.
    if (event.pointerType !== 'mouse') tracking = false;
  };
  const onLeave = () => {
    tracking = false;
  };
  const onDown = (event: PointerEvent) => {
    if (!field) return;
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (x < 0 || y < 0 || x > box.width || y > box.height) return;
    pushFrom(field, x, y);
  };

  const listening = { passive: true } as const;
  if (options.interactive) window.addEventListener('pointerdown', onDown, listening);
  if (follow) {
    window.addEventListener('pointermove', onMove, listening);
    window.addEventListener('pointerup', onRelease, listening);
    window.addEventListener('pointercancel', onRelease, listening);
    document.documentElement.addEventListener('pointerleave', onLeave, listening);
    window.addEventListener('blur', onLeave);
  }

  // Si el dispositivo no alcanza (cuadros de más de 24 ms seguidos), la figura
  // suelta la mitad de su polvo: se sigue leyendo y el movimiento vuelve a fluir.
  let slowFrames = 0;

  const stopTick = onVisibleTick(canvas, (_time, deltaMs) => {
    if (!field) return;
    slowFrames = deltaMs > 24 ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames > 45) {
      slowFrames = 0;
      if (field.forming && field.dustInUse > 400) trimDust(field, field.dustInUse / 2);
    }
    if (tracking) {
      const box = canvas.getBoundingClientRect();
      pointer.x = clientX - box.left;
      pointer.y = clientY - box.top;
      pointer.active =
        pointer.x > -POINTER_RADIUS &&
        pointer.y > -POINTER_RADIUS &&
        pointer.x < box.width + POINTER_RADIUS &&
        pointer.y < box.height + POINTER_RADIUS;
    } else {
      pointer.active = false;
    }
    stepField(field, deltaMs / 1000, pointer);
    paint(field, dpr);
  });

  return {
    burst: (x = 0.5, y = 0.5) => {
      if (field) emitBurst(field, x * field.width, y * field.height);
    },
    formShape: (shape, layout) => {
      if (field) setShape(field, shape, layout);
    },
    destroy: () => {
      stopTick();
      resizer.disconnect();
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      field = undefined;
    },
  };
}

export function Particles({
  kind,
  count = 120,
  colors,
  interactive = false,
  className,
  level: forcedLevel,
  ref,
}: ParticlesProps) {
  const contextLevel = useMotionLevel();
  const level = forcedLevel ?? contextLevel;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const palette = colors.join('|');

  useImperativeHandle(
    ref,
    () => ({
      burst: (x, y) => engineRef.current?.burst(x, y),
      formShape: (shape, layout) => engineRef.current?.formShape(shape, layout),
    }),
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || level === 'minimo') return;
    const engine = createEngine(canvas, {
      kind,
      count,
      colors: palette.split('|'),
      interactive,
      level,
    });
    engineRef.current = engine;
    return () => {
      engine?.destroy();
      engineRef.current = null;
    };
  }, [kind, count, palette, interactive, level]);

  if (level === 'minimo') return null;

  return (
    <canvas
      ref={canvasRef}
      className={className ? `mk-particles ${className}` : 'mk-particles'}
      data-kind={kind}
      aria-hidden="true"
    />
  );
}

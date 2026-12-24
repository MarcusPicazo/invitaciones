'use client';

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type Ref,
} from 'react';

import { onTick } from '../_runtime/motion-kit/clock';
import { dprCap } from '../_runtime/motion-kit/levels';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';

import { CAP_BOX, CAP_PATHS, CapStill } from './art';
import {
  autoLaunch,
  dragCap,
  flipScale,
  launch,
  releaseVelocity,
  restCap,
  stepCap,
  type Cap,
  type Sample,
  type Stage,
} from './toss.logic';

export interface CapTossHandle {
  /** Lanza el birrete solo (lo usa el final de la apertura). */
  toss: () => void;
}

interface CapTossProps {
  /** Hay lienzo: nivel con movimiento, pieza despierta y sin modo ligero. */
  live: boolean;
  /** Nombre del botón: "Lanzar el birrete". */
  label: string;
  /** Pista visible: "Arrástralo y suéltalo". */
  hint: string;
  /** Lo que se anuncia al lanzarlo: "¡Birrete al aire!". */
  done: string;
  /** El birrete llegó a lo más alto (o se lanzó, sin lienzo): punto de la ventana. */
  onApex?: (clientX: number, clientY: number) => void;
  ref?: Ref<CapTossHandle>;
}

/** Píxeles que el dedo debe moverse para que cuente como arrastre y no como toque. */
const DRAG_SLOP = 8;

/**
 * El momento "wow": el birrete se arrastra y se suelta, y vuela con física
 * (gravedad, giro y voltereta) sobre un lienzo 2D que cubre la portada.
 *
 * - El birrete en reposo es un botón de verdad: un toque, Enter o espacio lo
 *   lanzan solos (alternativa al arrastre).
 * - El lienzo solo existe con `live` y solo pide cuadros mientras el birrete
 *   está en la mano o en el aire. El resto del tiempo se ve el SVG quieto.
 * - Sin lienzo (`minimo`, modo ligero), el botón sigue ahí: anuncia el
 *   lanzamiento y avisa a `onApex`, sin mover nada.
 */
export function CapToss({ live, label, hint, done, onApex, ref }: CapTossProps) {
  const level = useMotionLevel();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const onApexRef = useRef(onApex);
  const [flying, setFlying] = useState(false);
  const [tosses, setTosses] = useState(0);

  const sim = useRef<{
    cap: Cap | null;
    stage: Stage;
    scale: number;
    stop: (() => void) | null;
    samples: Sample[];
    pointer: { id: number; x: number; y: number; dragging: boolean } | null;
    paths: Record<keyof typeof CAP_PATHS, Path2D> | null;
    colors: { cap: string; shade: string; accent: string };
    /** El toque ya se resolvió como arrastre: el `click` que sigue no cuenta. */
    swallowClick: boolean;
  }>({
    cap: null,
    stage: { width: 0, height: 0, restX: 0, restY: 0 },
    scale: 1,
    stop: null,
    samples: [],
    pointer: null,
    paths: null,
    colors: { cap: '#fff', shade: '#ccc', accent: '#d4b46a' },
    swallowClick: false,
  });

  useEffect(() => {
    onApexRef.current = onApex;
  }, [onApex]);

  /** Mide el escenario (el lienzo) y dónde descansa el birrete (el botón). */
  const measure = useCallback((): boolean => {
    const canvas = canvasRef.current;
    const button = buttonRef.current;
    if (!canvas || !button) return false;
    const box = canvas.getBoundingClientRect();
    const rest = button.getBoundingClientRect();
    if (box.width === 0 || rest.width === 0) return false;
    const state = sim.current;
    state.stage = {
      width: box.width,
      height: box.height,
      restX: rest.left + rest.width / 2 - box.left,
      restY: rest.top + rest.height / 2 - box.top,
    };
    state.scale = rest.width / CAP_BOX.width;
    const ratio = dprCap(level, window.devicePixelRatio || 1);
    const width = Math.round(box.width * ratio);
    const height = Math.round(box.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    // Los colores salen de propiedades de color del lienzo (ver `invitation.css`):
    // así llegan ya resueltos, aunque la paleta use `color-mix()`.
    const styles = getComputedStyle(canvas);
    state.colors = {
      cap: styles.color || state.colors.cap,
      shade: styles.borderTopColor || state.colors.shade,
      accent: styles.outlineColor || state.colors.accent,
    };
    return true;
  }, [level]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const state = sim.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || !state.cap) return;
    if (!state.paths) {
      state.paths = {
        skull: new Path2D(CAP_PATHS.skull),
        board: new Path2D(CAP_PATHS.board),
        button: new Path2D(CAP_PATHS.button),
        cord: new Path2D(CAP_PATHS.cord),
        tassel: new Path2D(CAP_PATHS.tassel),
      };
    }
    const ratio = canvas.width / state.stage.width;
    const { cap, paths, colors, scale } = state;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.setTransform(ratio, 0, 0, ratio, cap.x * ratio, cap.y * ratio);
    context.rotate(cap.angle);
    context.scale(scale, scale * flipScale(cap.flip));
    context.translate(-CAP_BOX.width / 2, -CAP_BOX.height / 2);
    context.fillStyle = colors.shade;
    context.fill(paths.skull);
    context.fillStyle = colors.cap;
    context.fill(paths.board);
    context.strokeStyle = colors.accent;
    context.lineWidth = 3;
    context.lineJoin = 'round';
    context.stroke(paths.cord);
    context.fillStyle = colors.accent;
    context.fill(paths.tassel);
    context.fill(paths.button);
  }, []);

  const stop = useCallback(() => {
    const state = sim.current;
    state.stop?.();
    state.stop = null;
    state.cap = null;
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setFlying(false);
  }, []);

  /** Pide cuadros al reloj mientras el birrete está en la mano o en el aire. */
  const run = useCallback(() => {
    const state = sim.current;
    if (state.stop) return;
    setFlying(true);
    state.stop = onTick((_time, deltaMs) => {
      const cap = state.cap;
      if (!cap) return;
      const event = stepCap(cap, deltaMs / 1000, state.stage);
      if (event === 'apex') {
        const box = canvasRef.current?.getBoundingClientRect();
        if (box) onApexRef.current?.(box.left + cap.x, box.top + cap.y);
      }
      if (event === 'land') {
        stop();
        return;
      }
      draw();
    });
  }, [draw, stop]);

  const announce = () => setTosses((count) => count + 1);

  const toss = useCallback(() => {
    const state = sim.current;
    if (!live || !measure()) {
      // Sin lienzo: el lanzamiento se anuncia y el confeti (si lo hay) sale del birrete.
      const box = buttonRef.current?.getBoundingClientRect();
      if (box) onApexRef.current?.(box.left + box.width / 2, box.top);
      announce();
      return;
    }
    if (state.cap?.phase === 'air') return;
    state.cap ??= restCap(state.stage);
    launch(state.cap, autoLaunch(state.stage), state.stage);
    announce();
    run();
  }, [live, measure, run]);

  useImperativeHandle(ref, () => ({ toss }), [toss]);

  // Al desmontar o al quedarse sin lienzo, no queda ningún reloj corriendo.
  useEffect(() => {
    const state = sim.current;
    return () => {
      state.stop?.();
      state.stop = null;
      state.cap = null;
    };
  }, [live]);

  // ── Arrastrar y soltar ──
  const local = (event: ReactPointerEvent) => {
    const box = canvasRef.current?.getBoundingClientRect();
    return { x: event.clientX - (box?.left ?? 0), y: event.clientY - (box?.top ?? 0) };
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const state = sim.current;
    state.swallowClick = false;
    if (!live || event.button !== 0 || state.cap?.phase === 'air' || !measure()) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const point = local(event);
    state.pointer = { id: event.pointerId, ...point, dragging: false };
    state.samples = [{ ...point, t: event.timeStamp }];
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const state = sim.current;
    const pointer = state.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    const point = local(event);
    if (!pointer.dragging) {
      if (Math.hypot(point.x - pointer.x, point.y - pointer.y) < DRAG_SLOP) return;
      pointer.dragging = true;
      state.cap = restCap(state.stage);
      run();
    }
    state.samples.push({ ...point, t: event.timeStamp });
    if (state.samples.length > 12) state.samples.shift();
    if (state.cap) dragCap(state.cap, point.x, point.y, state.stage);
  };

  const onPointerEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const state = sim.current;
    const pointer = state.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    state.pointer = null;
    if (!pointer.dragging || !state.cap) return;
    // El arrastre termina en lanzamiento: el clic que el navegador manda después sobra.
    state.swallowClick = true;
    launch(state.cap, releaseVelocity(state.samples), state.stage);
    announce();
  };

  const onClick = () => {
    const state = sim.current;
    if (state.swallowClick) {
      state.swallowClick = false;
      return;
    }
    toss();
  };

  return (
    <div className="pr-toss" data-flying={flying ? '' : undefined}>
      {live ? <canvas ref={canvasRef} className="pr-toss__canvas" aria-hidden="true" /> : null}
      <button
        ref={buttonRef}
        type="button"
        className="pr-toss__cap"
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onClick={onClick}
      >
        <CapStill />
      </button>
      <p className="pr-toss__hint">{hint}</p>
      {/* Cada lanzamiento se anuncia de nuevo: la clave fuerza a volver a leerlo. */}
      <p key={tosses} className="pr-toss__done" role="status">
        {tosses > 0 ? done : ''}
      </p>
    </div>
  );
}

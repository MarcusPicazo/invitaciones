'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

import { onVisibleTick } from '../_runtime/motion-kit/clock';
import { dprCap } from '../_runtime/motion-kit/levels';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { requestTiltPermission, useTilt } from '../_runtime/motion-kit/Tilt';

import { CrownStill } from './art';
import {
  crownAnchors,
  crownStrokes,
  depthGlow,
  glide,
  openingStages,
  project,
  REST_POSE,
  seeded,
  type Projected,
} from './geometry';

/**
 * La corona de luz: el "wow" de la colección.
 *
 * - Desde el primer pintado hay una corona quieta en SVG (`CrownStill`). Es la
 *   que queda en nivel `minimo`, en modo ligero y si JavaScript no llega.
 * - Con `awake`, un lienzo 2D la dibuja en 3D con líneas de luz y destellos:
 *   gira despacio, sigue la inclinación del teléfono (o el cursor, o el dedo al
 *   arrastrar: `useTilt`) y da una vuelta completa al tocarla (la alternativa de
 *   un toque, también con teclado).
 * - `setOpening(avance)` arma la corona: los destellos llegan de toda la
 *   pantalla, encienden las líneas y la corona desciende a su lugar soltando
 *   polvo de luz hacia el nombre.
 *
 * Un solo reloj (`onVisibleTick`), pausado fuera de pantalla; `devicePixelRatio`
 * limitado por nivel; los colores salen de la paleta (se leen del lienzo).
 */

export interface CrownHandle {
  /**
   * Avance de la apertura (0–1); `null` al terminar: la corona queda armada.
   * Con `from` (variante "cúpula") la corona ya está armada y parte de ese
   * lugar de la ventana: `y` es su centro y `width` su ancho, en píxeles.
   */
  setOpening: (progress: number | null, from?: { y: number; width: number }) => void;
  /** Una vuelta completa. */
  spin: () => void;
  /** Lluvia breve de destellos hacia abajo. */
  shower: () => void;
}

interface CrownProps {
  /** `false`: solo la corona quieta (antes de entrar, modo ligero). */
  awake: boolean;
  /** Nombre accesible del botón que la hace girar. */
  label: string;
  className?: string;
  ref?: Ref<CrownHandle>;
}

const SETTLED = { gather: 1, draw: 1, drop: 1 };
const MOBILE_QUERY = '(max-width: 767px), (pointer: coarse)';
const DROPS = 26;
const TAU = Math.PI * 2;

interface Engine {
  spin: () => void;
  shower: (amount: number) => void;
  destroy: () => void;
}

function createEngine(
  canvas: HTMLCanvasElement,
  cine: boolean,
  state: { stages: typeof SETTLED; tilt: { x: number; y: number } },
  onFirstFrame: () => void,
): Engine | null {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const mobile = window.matchMedia(MOBILE_QUERY).matches;
  const strokes = crownStrokes(cine ? 12 : 9);
  const anchors = crownAnchors(strokes, mobile ? (cine ? 96 : 40) : cine ? 150 : 56);
  const random = seeded(7);
  const sparks = anchors.map((anchor) => ({
    anchor,
    from: random() * TAU,
    reach: 0.85 + random() * 0.4,
    delay: random() * 0.42,
    phase: random() * TAU,
    pace: 0.7 + random() * 1.8,
    size: anchor.gem ? 2.3 : 0.7 + random() * 1.1,
  }));
  const drops = Array.from({ length: DROPS }, () => ({ x: 0, y: 0, speed: 0, life: 0, sway: 0 }));

  const ratio = Math.min(2, dprCap(cine ? 'cine' : 'suave', window.devicePixelRatio || 1));
  let width = 0;
  let height = 0;
  let colors = { glow: '#fff', gold: '#fff' };
  const resize = () => {
    // Medidas de maqueta, no las de pantalla: durante la apertura la corona está escalada.
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const style = window.getComputedStyle(canvas);
    colors = { glow: style.color, gold: style.outlineColor };
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  resize();

  let seconds = 0;
  let turn = 0;
  let turnGoal = 0;
  let pending = 0;
  let sinceDrop = 0;
  let painted = false;
  const pose = { ...REST_POSE };
  const at: Projected = { x: 0, y: 0, depth: 0 };

  const emit = (cx: number, cy: number, scale: number) => {
    const drop = drops.find((candidate) => candidate.life <= 0);
    if (!drop) return;
    drop.x = cx + (random() - 0.5) * scale * 1.7;
    drop.y = cy + scale * (0.25 + random() * 0.3);
    drop.speed = scale * (0.5 + random() * 0.6);
    drop.sway = random() * TAU;
    drop.life = 1;
  };

  const stop = onVisibleTick(canvas, (_time, deltaMs) => {
    if (width < 2 || height < 2) return;
    const delta = Math.min(deltaMs, 100) / 1000;
    seconds += delta;
    const { gather, draw, drop } = state.stages;

    // El lienzo sobresale de la caja de la corona (ver `theme.css`): estas
    // fracciones lo devuelven al centro y a la escala de la corona quieta.
    const cx = width / 2;
    const cy = height * 0.394;
    const scale = width * 0.28125;

    turn += (turnGoal - turn) * Math.min(1, delta * 3.2);
    pose.yaw =
      seconds * (cine ? 0.22 : 0.12) + state.tilt.x * 0.95 + turn + (1 - gather) ** 2 * 2.4;
    pose.pitch = REST_POSE.pitch + state.tilt.y * 0.2;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // ── Líneas de luz: lo de enfrente brilla; lo de atrás apenas se insinúa ──
    if (draw > 0) {
      for (const stroke of strokes) {
        const total = stroke.points.length / 3;
        const until = draw >= 1 ? total : Math.max(2, Math.ceil(total * draw));
        for (const front of [false, true]) {
          ctx.beginPath();
          let open = false;
          for (let index = 0; index < until; index += 1) {
            const p = index * 3;
            project(
              stroke.points[p] ?? 0,
              stroke.points[p + 1] ?? 0,
              stroke.points[p + 2] ?? 0,
              pose,
              at,
            );
            if (at.depth >= 0 === front) {
              if (open) ctx.lineTo(cx + at.x * scale, cy + at.y * scale);
              else ctx.moveTo(cx + at.x * scale, cy + at.y * scale);
              open = true;
            } else if (open) {
              // Cierra el tramo en el cruce para que no queden huecos.
              ctx.lineTo(cx + at.x * scale, cy + at.y * scale);
              open = false;
            }
          }
          const strength = (front ? 1 : 0.3) * draw;
          ctx.strokeStyle = colors.gold;
          ctx.globalAlpha = 0.2 * strength;
          ctx.lineWidth = 4.5 * stroke.weight;
          ctx.stroke();
          ctx.strokeStyle = colors.glow;
          ctx.globalAlpha = 0.9 * strength;
          ctx.lineWidth = 1.05 * stroke.weight;
          ctx.stroke();
        }
      }
    }

    // ── Destellos: llegan de lejos, se posan en la corona y titilan con ella ──
    ctx.fillStyle = colors.glow;
    ctx.strokeStyle = colors.glow;
    for (const spark of sparks) {
      project(spark.anchor.x, spark.anchor.y, spark.anchor.z, pose, at);
      let x = cx + at.x * scale;
      let y = cy + at.y * scale;
      const arrive = gather >= 1 ? 1 : glide(Math.min(1, Math.max(0, gather - spark.delay) / 0.58));
      if (arrive <= 0) continue;
      if (arrive < 1) {
        const angle = spark.from + (1 - arrive) * 1.4;
        const far = spark.reach * width * 0.5 * (1 - arrive);
        x += Math.cos(angle) * far;
        y += Math.sin(angle) * far * 0.8;
      }
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(seconds * spark.pace + spark.phase));
      const alpha = arrive * (arrive < 1 ? 0.95 : twinkle * depthGlow(at.depth, 0.2));
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, spark.size, 0, TAU);
      ctx.fill();
      if (spark.anchor.gem && arrive >= 1) {
        // Gema: un destello de cuatro puntas que respira.
        const ray = (5 + 5 * twinkle) * depthGlow(at.depth, 0.35);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x - ray, y);
        ctx.lineTo(x + ray, y);
        ctx.moveTo(x, y - ray * 1.5);
        ctx.lineTo(x, y + ray * 1.5);
        ctx.stroke();
      }
    }

    // ── Polvo de luz que baja hacia el nombre ──
    sinceDrop += delta;
    if (drop > 0.2 && drop < 1 && sinceDrop > 0.05) pending = Math.max(pending, 1);
    if (cine && drop >= 1 && sinceDrop > 1.1) pending = Math.max(pending, 1);
    if (pending > 0 && sinceDrop > 0.04) {
      emit(cx, cy, scale);
      pending -= 1;
      sinceDrop = 0;
    }
    for (const item of drops) {
      if (item.life <= 0) continue;
      item.y += item.speed * delta;
      item.life -= delta * 0.55;
      if (item.y > height) item.life = 0;
      const x = item.x + Math.sin(seconds * 2 + item.sway) * 5;
      ctx.globalAlpha = Math.max(0, Math.sin(Math.min(1, item.life) * Math.PI)) * 0.85;
      ctx.beginPath();
      ctx.arc(x, item.y, 1.3, 0, TAU);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    if (!painted) {
      painted = true;
      onFirstFrame();
    }
  });

  return {
    spin: () => {
      turnGoal += TAU;
    },
    shower: (amount) => {
      pending += amount;
    },
    destroy: () => {
      stop();
      sizes.disconnect();
    },
  };
}

export function Crown({ awake, label, className, ref }: CrownProps) {
  const level = useMotionLevel();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const state = useRef({ stages: SETTLED, tilt: { x: 0, y: 0 } });
  const opening = useRef<'no' | 'gather' | 'formed'>('no');
  const live = awake && level !== 'minimo';

  useTilt(rootRef, {
    max: 22,
    smoothing: 0.09,
    disabled: !live,
    onTilt: (value) => {
      state.current.tilt = value;
    },
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root || !live) return;
    const created = createEngine(canvas, level === 'cine', state.current, () => {
      root.dataset.live = '';
    });
    engine.current = created;
    return () => {
      created?.destroy();
      engine.current = null;
      delete root.dataset.live;
    };
  }, [live, level]);

  useImperativeHandle(
    ref,
    () => ({
      setOpening: (progress, from) => {
        const root = rootRef.current;
        if (!root) return;
        if (progress === null) {
          opening.current = 'no';
          delete root.dataset.opening;
          state.current.stages = SETTLED;
          for (const name of ['--cdl-lift', '--cdl-rise', '--cdl-grow']) {
            root.style.removeProperty(name);
          }
          return;
        }
        if (opening.current === 'no') {
          // Al empezar: cuánto hay que subir la corona para que nazca al centro
          // de la ventana (o dentro de la cúpula, a su tamaño).
          opening.current = from ? 'formed' : 'gather';
          root.dataset.opening = opening.current;
          root.style.removeProperty('--cdl-lift');
          const box = root.getBoundingClientRect();
          const rise = (from?.y ?? window.innerHeight * 0.44) - (box.top + box.height * 0.42);
          root.style.setProperty('--cdl-rise', `${rise.toFixed(1)}px`);
          if (from && box.width > 0) {
            root.style.setProperty('--cdl-grow', (from.width / box.width - 1).toFixed(4));
          }
        }
        const stages = openingStages(progress);
        state.current.stages =
          opening.current === 'formed' ? { gather: 1, draw: 1, drop: stages.drop } : stages;
        root.style.setProperty('--cdl-lift', (1 - stages.drop).toFixed(4));
      },
      spin: () => engine.current?.spin(),
      shower: () => engine.current?.shower(14),
    }),
    [],
  );

  return (
    <div ref={rootRef} className={className ? `cdl-crown ${className}` : 'cdl-crown'}>
      <CrownStill />
      {live ? (
        <>
          <canvas ref={canvasRef} className="cdl-crown__canvas" aria-hidden="true" />
          <button
            type="button"
            className="cdl-crown__spin"
            aria-label={label}
            onClick={() => {
              // En iPhone, el permiso del sensor solo se puede pedir dentro de un toque.
              if (level === 'cine') void requestTiltPermission();
              engine.current?.spin();
            }}
          />
        </>
      ) : null}
    </div>
  );
}

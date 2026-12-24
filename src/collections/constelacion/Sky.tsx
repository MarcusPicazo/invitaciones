'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';

import { onVisibleTick } from '../_runtime/motion-kit/clock';
import { dprCap, particleCount, type MotionLevel } from '../_runtime/motion-kit/levels';
import { useMotionLevel } from '../_runtime/motion-kit/MotionLevel';
import { useTilt } from '../_runtime/motion-kit/Tilt';

import { descent, makeStars, projectStar, tileSide, twinkle, type Camera } from './stars';

/**
 * El cielo: fondo fijo de las tres piezas.
 *
 * - Debajo hay un cielo quieto pintado con CSS (`.co-sky__still`): es lo que se
 *   ve en `minimo`, en modo ligero y antes de que la pieza despierte.
 * - Encima, un lienzo 2D con estrellas en profundidad. En `cine` el cielo gira
 *   despacio y sigue la inclinación del teléfono (o el mouse): las estrellas
 *   cercanas se desplazan más que las lejanas. Donde pasa el dedo o el cursor,
 *   las estrellas vecinas se unen en una constelación pasajera.
 * - Firma de scroll: al bajar por la página la cámara desciende (las estrellas
 *   suben a distinta velocidad) y cerca del final asoma la luz del horizonte.
 *
 * Es decorativo (`aria-hidden`) y no recibe toques.
 */
export interface SkyHandle {
  /** Enciende una estrella nueva en un punto de la ventana (al confirmar asistencia). */
  light: (clientX: number, clientY: number) => void;
}

interface SkyProps {
  lite: boolean;
  /** `false`: el cielo espera quieto (sin lienzo) hasta que la pieza despierte. */
  awake: boolean;
  ref?: Ref<SkyHandle>;
}

const MOBILE_QUERY = '(max-width: 767px), (pointer: coarse)';
/** Radio (px) en el que el dedo une estrellas. */
const REACH = 110;

interface Flare {
  x: number;
  y: number;
  age: number;
}

function createSky(canvas: HTMLCanvasElement, root: HTMLElement, level: MotionLevel) {
  const context = canvas.getContext('2d');
  if (!context) return null;
  const cine = level === 'cine';
  const isMobile = window.matchMedia(MOBILE_QUERY).matches;
  const stars = makeStars(particleCount(level, isMobile ? 300 : 600, isMobile));
  const dpr = dprCap(level, window.devicePixelRatio || 1);
  const view = { width: 1, height: 1 };
  let side = 1;
  let colors = ['#f2eee6', '#d4b46a', '#8fa8c8'];

  const readColors = () => {
    const style = getComputedStyle(root);
    const read = (name: string, fallback: string) =>
      style.getPropertyValue(name).trim() || fallback;
    colors = [
      read('--co-paper', '#f2eee6'),
      read('--co-glow', '#d4b46a'),
      read('--co-cool', '#8fa8c8'),
    ];
  };
  readColors();
  // El Estudio cambia la paleta en vivo: los colores se vuelven a leer.
  const paletteWatcher = new MutationObserver(readColors);
  paletteWatcher.observe(root, { attributes: true, attributeFilter: ['data-palette', 'style'] });

  const fit = () => {
    view.width = window.innerWidth;
    view.height = window.innerHeight;
    side = tileSide(view);
    canvas.width = Math.round(view.width * dpr);
    canvas.height = Math.round(view.height * dpr);
  };
  fit();
  window.addEventListener('resize', fit);

  const tilt = { x: 0, y: 0 };
  // `quiet`: segundos desde el último movimiento del dedo o del cursor.
  const pointer = { x: 0, y: 0, strength: 0, active: false, quiet: 9 };
  const flares: Flare[] = [];
  let meteor: { x: number; y: number; age: number } | undefined;
  let nextMeteor = 6;
  let spin = 0;
  let lastGlow = -1;
  let frame = 0;

  const onMove = (event: PointerEvent) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
    pointer.quiet = 0;
  };
  const onLeave = () => {
    pointer.active = false;
  };
  if (cine) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('pointerup', onLeave, { passive: true });
    window.addEventListener('pointercancel', onLeave, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
  }

  const near: [number, number, number][] = [];
  let atlas: SVGElement | null | undefined;

  const draw = (time: number, deltaMs: number) => {
    // En `suave` basta con la mitad de los cuadros: el cielo casi no se mueve.
    frame += 1;
    if (!cine && frame % 2 === 1) return;
    const dt = Math.min(deltaMs, 100) / 1000;
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - view.height;

    // La luz del horizonte crece al final del descenso (solo opacidad).
    const glow = descent(scrollY, maxScroll);
    if (Math.abs(glow - lastGlow) > 0.004) {
      lastGlow = glow;
      root.style.setProperty('--co-descent', glow.toFixed(3));
    }

    if (cine) spin += dt * 0.012;
    const camera: Camera = {
      angle: spin + tilt.x * 0.42,
      panX: -tilt.x * 46,
      panY: -scrollY * 0.32 - tilt.y * 40,
    };
    // La constelación pasajera dura mientras el dedo se mueve; quieto, se apaga.
    pointer.quiet += dt;
    const wanted = pointer.active && pointer.quiet < 1.2 ? 1 : 0;
    pointer.strength += (wanted - pointer.strength) * Math.min(1, dt * (wanted ? 6 : 2));

    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, view.width, view.height);
    near.length = 0;
    let tint = -1;
    for (const star of stars) {
      const [x, y] = projectStar(star, camera, view, side);
      if (x < -6 || y < -6 || x > view.width + 6 || y > view.height + 6) continue;
      if (star.tint !== tint) {
        tint = star.tint;
        context.fillStyle = colors[tint] ?? '#fff';
      }
      let alpha = twinkle(star, time, cine ? 0.55 : 0.3);
      let size = star.size;
      if (pointer.strength > 0.02) {
        const distance = Math.hypot(x - pointer.x, y - pointer.y);
        if (distance < REACH) {
          const pull = (1 - distance / REACH) * pointer.strength;
          alpha = Math.min(1, alpha + pull);
          size += pull * 1.1;
          if (near.length < 6) near.push([x, y, pull]);
        }
      }
      context.globalAlpha = alpha;
      if (size < 1.15) {
        context.fillRect(x - size, y - size, size * 2, size * 2);
      } else {
        // Las estrellas grandes llevan destello en cruz.
        context.beginPath();
        context.arc(x, y, size, 0, Math.PI * 2);
        context.fill();
        const ray = size * 3.4;
        context.globalAlpha = alpha * 0.4;
        context.fillRect(x - ray, y - 0.4, ray * 2, 0.8);
        context.fillRect(x - 0.4, y - ray, 0.8, ray * 2);
      }
    }

    // Constelación pasajera: las estrellas junto al dedo se unen.
    if (near.length > 1) {
      context.strokeStyle = colors[1] ?? '#fff';
      context.lineWidth = 0.8;
      context.globalAlpha = 0.5 * pointer.strength;
      context.beginPath();
      // Cadena por cercanía: de la estrella más próxima al dedo a su vecina, y así.
      let fromX = pointer.x;
      let fromY = pointer.y;
      for (let step = 0; step < near.length; step += 1) {
        let pick = -1;
        let best = Number.POSITIVE_INFINITY;
        near.forEach(([x, y, used], index) => {
          const distance = Math.hypot(x - fromX, y - fromY);
          if (used >= 0 && distance < best) {
            best = distance;
            pick = index;
          }
        });
        const star = near[pick];
        if (!star) break;
        [fromX, fromY] = star;
        star[2] = -1;
        if (step === 0) context.moveTo(fromX, fromY);
        else context.lineTo(fromX, fromY);
      }
      context.stroke();
    }

    // Estrella fugaz, de vez en cuando.
    if (cine) {
      nextMeteor -= dt;
      if (nextMeteor <= 0 && !meteor) {
        meteor = { x: view.width * (0.2 + Math.random() * 0.7), y: view.height * 0.1, age: 0 };
        nextMeteor = 7 + Math.random() * 9;
      }
      if (meteor) {
        meteor.age += dt;
        const t = meteor.age / 0.9;
        if (t >= 1) {
          meteor = undefined;
        } else {
          const headX = meteor.x - t * 210;
          const headY = meteor.y + t * 130;
          const tail = context.createLinearGradient(headX, headY, headX + 80, headY - 50);
          tail.addColorStop(0, colors[0] ?? '#fff');
          tail.addColorStop(1, 'transparent');
          context.globalAlpha = Math.sin(t * Math.PI) * 0.9;
          context.strokeStyle = tail;
          context.lineWidth = 1.4;
          context.beginPath();
          context.moveTo(headX, headY);
          context.lineTo(headX + 80, headY - 50);
          context.stroke();
        }
      }
    }

    // La estrella del invitado: un anillo que se abre y rayos que se apagan.
    for (let index = flares.length - 1; index >= 0; index -= 1) {
      const flare = flares[index] as Flare;
      flare.age += dt;
      const t = flare.age / 2.4;
      if (t >= 1) {
        flares.splice(index, 1);
        continue;
      }
      const fade = 1 - t;
      context.strokeStyle = colors[1] ?? '#fff';
      context.fillStyle = colors[1] ?? '#fff';
      context.lineWidth = 1.2;
      context.globalAlpha = fade * 0.8;
      context.beginPath();
      context.arc(flare.x, flare.y, 12 + t * 190, 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = fade;
      for (let ray = 0; ray < 12; ray += 1) {
        const angle = (ray / 12) * Math.PI * 2 + t;
        const from = 18 + t * 70;
        const to = from + 16 + (ray % 2) * 14;
        context.fillRect(
          flare.x + Math.cos(angle) * to - 1,
          flare.y + Math.sin(angle) * to - 1,
          2.2 * fade + 0.6,
          2.2 * fade + 0.6,
        );
      }
    }
    context.globalAlpha = 1;
  };

  const stop = onVisibleTick(canvas, draw);

  return {
    setTilt: (x: number, y: number) => {
      tilt.x = x;
      tilt.y = y;
      // La carta celeste de la portada gira con el cielo.
      atlas ??= root.querySelector<SVGElement>('.co-hero__atlas');
      if (atlas) atlas.style.transform = `rotate(${(x * 16).toFixed(2)}deg)`;
    },
    light: (clientX: number, clientY: number) => {
      flares.push({ x: clientX, y: clientY, age: 0 });
    },
    destroy: () => {
      stop();
      paletteWatcher.disconnect();
      window.removeEventListener('resize', fit);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('pointerup', onLeave);
      window.removeEventListener('pointercancel', onLeave);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      root.style.removeProperty('--co-descent');
      atlas?.style.removeProperty('transform');
    },
  };
}

export function Sky({ lite, awake, ref }: SkyProps) {
  const level = useMotionLevel();
  const skyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof createSky>>(null);
  const live = awake && !lite && level !== 'minimo';

  useTilt(skyRef, {
    max: 22,
    smoothing: 0.07,
    disabled: !live,
    onTilt: (value) => engine.current?.setTilt(value.x, value.y),
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = skyRef.current?.closest<HTMLElement>('.cl-constelacion');
    if (!live || !canvas || !root) return;
    const sky = createSky(canvas, root, level);
    engine.current = sky;
    return () => {
      engine.current = null;
      sky?.destroy();
    };
  }, [live, level]);

  useImperativeHandle(
    ref,
    () => ({ light: (clientX, clientY) => engine.current?.light(clientX, clientY) }),
    [],
  );

  return (
    <div ref={skyRef} className="co-sky" data-live={live ? '' : undefined} aria-hidden="true">
      <div className="co-sky__still" />
      {live ? <canvas ref={canvasRef} className="co-sky__canvas" /> : null}
      <div className="co-sky__glow" />
    </div>
  );
}

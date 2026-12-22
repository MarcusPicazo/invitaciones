/**
 * Giro: los anillos de la colección, uno por cada vuelta al sol (quince en unos
 * XV años, dieciséis en un Sweet 16).
 *
 * Cada anillo es una elipse que se inclina y gira; sobre cada una corre una
 * cuenta. Aquí viven la geometría (compartida por el lienzo animado y por la
 * versión estática en SVG) y el motor del lienzo, con su propio
 * `requestAnimationFrame`: se pausa cuando el lienzo no está en pantalla o la
 * pestaña está oculta, y no falla si el navegador no entrega un contexto 2D.
 */

/** Anillos cuando no se indica otra cuenta: los de unos XV años. */
export const RING_COUNT = 15;

/** Instante y giro de la pose estática: el lienzo arranca desde ahí, sin salto. */
export const STILL_TIME = 2.2;
export const STILL_SPIN = 0.9;

export interface RingShape {
  /** Posición del anillo entre el centro (0) y el borde (1). */
  f: number;
  /** Radio mayor y menor, como fracción del radio total. */
  rx: number;
  ry: number;
  /** Rotación de la elipse, en radianes. */
  rot: number;
  /** Ángulo de la cuenta sobre la elipse, en radianes. */
  bead: number;
}

export function ringShape(
  index: number,
  count: number,
  energy: number,
  time: number,
  spin: number,
): RingShape {
  const f = count > 1 ? index / (count - 1) : 1;
  const rx = 0.14 + 0.86 * f;
  const tilt = energy * 1.25 * Math.sin(time * 0.55 + index * 0.44) + energy * 0.25;
  return {
    f,
    rx,
    ry: Math.abs(rx * Math.cos(tilt)),
    rot: spin * (0.6 + f * 0.8) + index * 0.21 * energy,
    bead: -Math.PI / 2 + time * (0.9 - f * 0.5) + index * 1.7,
  };
}

type Rgb = [number, number, number];

function parseHex(value: string): Rgb | null {
  const hex = value.trim().replace(/^#/, '');
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((char) => char + char)
          .join('')
      : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16)) as Rgb;
}

/** Degradado de `count` colores que pasa por todas las paradas de `palette`. */
export function colorRamp(palette: readonly string[], count: number): string[] {
  const stops = palette.map(parseHex).filter((stop): stop is Rgb => stop !== null);
  if (stops.length === 0) return Array.from({ length: count }, () => '#e4007c');
  if (stops.length === 1) stops.push(stops[0] as Rgb);
  return Array.from({ length: count }, (_, index) => {
    const position = (count > 1 ? index / (count - 1) : 0) * (stops.length - 1);
    const from = Math.min(stops.length - 2, Math.floor(position));
    const mix = position - from;
    const a = stops[from] as Rgb;
    const b = stops[from + 1] as Rgb;
    return `rgb(${a.map((channel, i) => Math.round(channel + ((b[i] as number) - channel) * mix)).join(',')})`;
  });
}

/** Lee variables de color (`--qv-rosa`…) del elemento, ya resueltas por la paleta activa. */
export function readPalette(element: Element, names: readonly string[]): string[] {
  const style = getComputedStyle(element);
  return names.map((name) => style.getPropertyValue(name).trim());
}

export interface GiroOptions {
  /** Colores del centro al borde. */
  palette: readonly string[];
  /** Cuántos anillos: uno por vuelta al sol. */
  count?: number;
  energy?: number;
  beads?: boolean;
  interactive?: boolean;
  lineWidth?: number;
  /** Radio máximo como fracción del ancho y del alto del lienzo. */
  fill?: number;
  fillH?: number;
  cx?: number;
  cy?: number;
  /** Velocidad de giro en reposo. */
  vel?: number;
  /** Cuánto de cada anillo está dibujado al empezar (0 a 1). */
  drawn?: number;
  /** Se llama en cada cuadro, antes de dibujar. Sirve para secuencias (la apertura). */
  onFrame?: (giro: Giro, dt: number) => void;
}

export interface Giro {
  /** Cuánto se ha dibujado cada anillo, de 0 a 1. */
  draw: number[];
  energy: number;
  /** Inclinación a la que tienden los anillos. */
  target: number;
  vel: number;
  scale: number;
  /** Da un impulso al giro. */
  kick: (amount: number) => void;
  /** Entrada: crece desde `from` hasta su tamaño en `seconds`, tras esperar `delay`. */
  grow: (from: number, seconds: number, delay?: number) => void;
  destroy: () => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));

/**
 * Enciende los anillos sobre un lienzo. Devuelve `null` si no hay contexto 2D
 * (la pieza se queda con la versión estática).
 */
export function createGiro(canvas: HTMLCanvasElement, options: GiroOptions): Giro | null {
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext('2d');
  } catch {
    context = null;
  }
  if (!context) return null;
  const ctx = context;

  const o = {
    energy: 0.32,
    beads: true,
    interactive: true,
    lineWidth: 1.5,
    fill: 0.46,
    fillH: 0.4,
    cx: 0.5,
    cy: 0.5,
    vel: 0.16,
    drawn: 1,
    ...options,
  };
  const n = Math.max(1, Math.round(options.count ?? RING_COUNT));
  const colors = colorRamp(o.palette, n);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let visible = true;
  let frame = 0;
  let last = 0;
  let time = STILL_TIME;
  let spin = STILL_SPIN;
  let growFrom = 1;
  let growFor = 0;
  let growAt = 0;
  let destroyed = false;

  const giro: Giro = {
    draw: Array.from({ length: n }, () => o.drawn),
    energy: o.energy,
    target: o.energy,
    vel: o.vel,
    scale: 1,
    kick(amount) {
      giro.vel += amount;
      loop();
    },
    grow(from, seconds, delay = 0) {
      growFrom = from;
      growFor = seconds;
      growAt = -delay;
      giro.scale = from;
      loop();
    },
    destroy,
  };

  function render() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const radius = Math.min(width * o.fill, height * o.fillH) * giro.scale;
    const cx = width * o.cx;
    const cy = height * o.cy;
    for (let i = 0; i < n; i++) {
      const progress = giro.draw[i] ?? 0;
      if (progress <= 0.001) continue;
      const shape = ringShape(i, n, giro.energy, time, spin);
      const rx = radius * shape.rx;
      const ry = Math.max(0.5, radius * shape.ry);
      const color = colors[i] ?? '#e4007c';
      const outer = i === n - 1;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, shape.rot, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
      ctx.strokeStyle = color;
      ctx.lineWidth = outer ? o.lineWidth * 2.2 : o.lineWidth;
      ctx.stroke();
      if (o.beads && progress > 0.02) {
        // Mientras el anillo se dibuja, la cuenta va en la punta del trazo.
        const angle = progress < 1 ? -Math.PI / 2 + Math.PI * 2 * progress : shape.bead;
        const bx = rx * Math.cos(angle);
        const by = ry * Math.sin(angle);
        const cos = Math.cos(shape.rot);
        const sin = Math.sin(shape.rot);
        ctx.beginPath();
        ctx.arc(
          cx + bx * cos - by * sin,
          cy + bx * sin + by * cos,
          outer ? o.lineWidth * 4.2 : o.lineWidth * 2.1,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = color;
        ctx.fill();
      }
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    render();
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    o.onFrame?.(giro, dt);
    if (growAt < growFor) {
      growAt += dt;
      giro.scale = growFrom + (1 - growFrom) * easeOutExpo(Math.max(0, growAt) / growFor);
    }
    spin += giro.vel * dt;
    giro.vel += (o.vel * (giro.vel < 0 ? -1 : 1) - giro.vel) * dt * 0.9;
    const want = giro.target + Math.min(0.75, Math.abs(giro.vel) * 0.11);
    giro.energy += (want - giro.energy) * dt * 2.4;
    render();
    loop();
  }

  function loop() {
    if (frame || destroyed || !visible || document.hidden) return;
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    last = performance.now();
    loop();
  }

  // Pausa fuera de pantalla y con la pestaña oculta.
  const observer =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (entries) => {
            visible = entries.some((entry) => entry.isIntersecting);
            if (visible) wake();
            else if (frame) {
              cancelAnimationFrame(frame);
              frame = 0;
            }
          },
          { rootMargin: '80px' },
        )
      : null;
  observer?.observe(canvas);
  document.addEventListener('visibilitychange', wake);

  const resizer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  if (resizer) resizer.observe(canvas);
  else window.addEventListener('resize', resize);

  // Arrastrar acelera el giro; un clic le da un impulso.
  let down = false;
  let pointerX = 0;
  const onDown = (event: PointerEvent) => {
    down = true;
    pointerX = event.clientX;
  };
  const onMove = (event: PointerEvent) => {
    if (!down) return;
    const dx = event.clientX - pointerX;
    pointerX = event.clientX;
    giro.vel = clamp(giro.vel + dx * 0.035, -9, 9);
    loop();
  };
  const onUp = () => {
    down = false;
  };
  const onClick = () => giro.kick((giro.vel < 0 ? -1 : 1) * 2.6);
  if (o.interactive) {
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    canvas.addEventListener('click', onClick);
  }

  function destroy() {
    destroyed = true;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    observer?.disconnect();
    resizer?.disconnect();
    document.removeEventListener('visibilitychange', wake);
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    canvas.removeEventListener('click', onClick);
  }

  resize();
  wake();
  return giro;
}

export interface BurstOptions {
  colors: readonly string[];
  /** Origen, como fracción del ancho y del alto. */
  x?: number;
  y?: number;
  duration?: number;
}

/**
 * Confeti de arcos: los anillos se rompen en fiesta. Corre una sola vez y deja
 * el lienzo limpio. Devuelve cómo cancelarlo.
 */
export function arcBurst(canvas: HTMLCanvasElement, options: BurstOptions): () => void {
  let context: CanvasRenderingContext2D | null = null;
  try {
    context = canvas.getContext('2d');
  } catch {
    context = null;
  }
  if (!context) return () => {};
  const ctx = context;

  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = rect.width;
  const height = rect.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const colors = options.colors.length > 0 ? options.colors : ['#e4007c'];
  const count = Math.min(150, Math.round(width / 4) + 50);
  const originX = width * (options.x ?? 0.5);
  const originY = height * (options.y ?? 0.45);
  const pieces = Array.from({ length: count }, (_, index) => {
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.35 + Math.random()) * Math.max(width, height) * 0.9;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - height * 0.35,
      radius: 6 + Math.random() * 18,
      angle: Math.random() * 6.28,
      turn: (Math.random() - 0.5) * 9,
      length: 0.5 + Math.random() * 1.6,
      color: colors[index % colors.length] ?? '#e4007c',
      lineWidth: 2 + Math.random() * 3,
      dot: index % 6 === 0,
    };
  });

  const duration = options.duration ?? 3600;
  const start = performance.now();
  let last = start;
  let frame = 0;

  function step(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const progress = (now - start) / duration;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (progress >= 1) {
      frame = 0;
      return;
    }
    ctx.globalAlpha = progress > 0.7 ? (1 - progress) / 0.3 : 1;
    ctx.lineCap = 'round';
    for (const piece of pieces) {
      piece.vx *= 1 - 1.5 * dt;
      piece.vy = piece.vy * (1 - 1.5 * dt) + height * 0.85 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.angle += piece.turn * dt;
      ctx.beginPath();
      if (piece.dot) {
        ctx.arc(piece.x, piece.y, piece.lineWidth * 1.3, 0, 6.3);
        ctx.fillStyle = piece.color;
        ctx.fill();
      } else {
        ctx.arc(piece.x, piece.y, piece.radius, piece.angle, piece.angle + piece.length);
        ctx.strokeStyle = piece.color;
        ctx.lineWidth = piece.lineWidth;
        ctx.stroke();
      }
    }
    frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);

  return () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
}

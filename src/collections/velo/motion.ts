import { clamp, cubicBezier, lerp, progressIn, type Bezier } from '../_runtime/motion-kit/easings';

/**
 * Movimiento propio de Velo, como cuentas puras (sin DOM): sus tres curvas, la
 * geometría del brochazo que cambia de capítulo y las posturas de la portada
 * (ventana → a sangre → miniatura).
 */

// ── Curvas ────────────────────────────────────────────────────────────────────

/**
 * Las tres curvas de la colección. Los mismos números están en `theme.css`
 * (`--vl-seda`, `--vl-caida`, `--vl-brocha`).
 *
 * - `seda`: lo que flota o se posa (tela ligera: arranca pronto, frena largo).
 * - `caida`: tela con peso que cae o se levanta (tarda en arrancar, llega firme).
 * - `brocha`: lo que se pinta (ataque rápido, final seco).
 */
export const CURVES = {
  seda: [0.22, 0.82, 0.14, 1],
  caida: [0.6, 0, 0.12, 1],
  brocha: [0.76, 0.02, 0.32, 1],
} as const satisfies Record<string, Bezier>;

export type CurveName = keyof typeof CURVES;

export const curve: Record<CurveName, (time: number) => number> = {
  seda: cubicBezier(CURVES.seda),
  caida: cubicBezier(CURVES.caida),
  brocha: cubicBezier(CURVES.brocha),
};

// ── El brochazo ───────────────────────────────────────────────────────────────

/** Pasadas de brocha: límites (fracción del alto), de arriba abajo. */
const PASS_EDGES = [-0.05, 0.19, 0.4, 0.61, 0.81, 1.05];
/** Cada pasada se monta sobre sus vecinas: tapa el vaivén del borde. */
const PASS_OVERLAP = 0.034;
/** Cuándo arranca cada pasada y cuánto dura (fracción del avance). */
const PASS_STAGGER = 0.125;
const PASS_WINDOW = 0.48;
/** Cuánto se adelanta la cerda más larga (fracción del ancho). */
const REACH = 0.22;
const FINGERS = 8;
const EDGE_SAMPLES = 7;

const round = (value: number) => Math.round(value * 10) / 10;

/** Número entre 0 y 1, siempre el mismo para el mismo índice y semilla. */
export function grain(index: number, seed = 1): number {
  const value = Math.sin(index * 91.7 + seed * 47.3) * 15731.743;
  return value - Math.floor(value);
}

export const BRUSH_PASSES = PASS_EDGES.length - 1;

/**
 * Avance (0–1) de la pasada `index` (0 es la de arriba). Se pinta de abajo
 * hacia arriba: lo último que queda del capítulo anterior está arriba de la
 * pantalla, y así es lo último que se cubre.
 */
export function passProgress(progress: number, index: number): number {
  const start = (BRUSH_PASSES - 1 - index) * PASS_STAGGER;
  return curve.brocha(progressIn(clamp(progress), start, start + PASS_WINDOW));
}

/**
 * Hasta dónde llega el cuerpo de una pasada (fracción del ancho, en su sentido
 * de avance). En 0 todo queda fuera, cerdas incluidas; en 1 hasta los valles
 * entre cerdas pasaron el borde de enfrente.
 */
export function passReach(local: number): number {
  return lerp(-(REACH + 0.04), 1 + 0.09, clamp(local));
}

/**
 * El brochazo como `clip-path: path(…)` para una caja de `width × height` px.
 *
 * Cinco pasadas anchas, una encima de otra, que van y vienen (izquierda a
 * derecha, luego de regreso) y suben desde el pie de la pantalla. Cada una tiene los cantos ondulados y termina en
 * una punta de cerdas redondeadas y desiguales: se lee como pintura, no como
 * una persiana. Todas las pasadas giran en el mismo sentido para que se sumen
 * (regla `nonzero`).
 */
export function brushPath(progress: number, width: number, height: number, seed = 1): string {
  const parts: string[] = [];
  for (let pass = 0; pass < BRUSH_PASSES; pass += 1) {
    const local = passProgress(progress, pass);
    if (local <= 0) continue;
    const flip = pass % 2 === 1;
    const top = ((PASS_EDGES[pass] ?? 0) - PASS_OVERLAP) * height;
    const bottom = ((PASS_EDGES[pass + 1] ?? 1) + PASS_OVERLAP) * height;
    const reach = passReach(local) * width;
    const start = -0.06 * width;
    const wobble = 0.013 * height;
    const px = (x: number) => round(flip ? width - x : x);
    // Canto ondulado: dos senos de distinta frecuencia, fijos para cada pasada.
    const edge = (x: number, base: number, which: number) =>
      base +
      wobble *
        (0.62 * Math.sin((x / width) * 5.1 + pass * 1.7 + which * 2.3 + seed) +
          0.38 * Math.sin((x / width) * 11.3 + pass * 0.6 + which + seed * 2));
    // La pasada invertida recorre primero su canto de abajo: así gira igual que las demás.
    const first = flip ? bottom : top;
    const second = flip ? top : bottom;
    const firstWhich = flip ? 1 : 0;

    const points: [number, number][] = [];
    for (let sample = 0; sample <= EDGE_SAMPLES; sample += 1) {
      const x = lerp(start, reach, sample / EDGE_SAMPLES);
      points.push([x, edge(x, first, firstWhich)]);
    }
    const head = points[0] ?? [start, first];
    let d = `M${px(head[0])} ${round(head[1])}`;
    for (let index = 1; index < points.length - 1; index += 1) {
      const [x, y] = points[index] ?? head;
      const [nx, ny] = points[index + 1] ?? head;
      d += `Q${px(x)} ${round(y)} ${px((x + nx) / 2)} ${round((y + ny) / 2)}`;
    }
    const last = points[points.length - 1] ?? head;
    d += `L${px(last[0])} ${round(last[1])}`;

    // La punta: cerdas de alto y largo desigual; las del centro llegan más lejos.
    const cuts = [0];
    for (let finger = 1; finger < FINGERS; finger += 1) {
      cuts.push((finger + (grain(pass * 7 + finger, seed) - 0.5) * 0.7) / FINGERS);
    }
    cuts.push(1);
    for (let finger = 0; finger < FINGERS; finger += 1) {
      const from = lerp(last[1], edge(reach, second, 1 - firstWhich), cuts[finger] ?? 0);
      const to = lerp(last[1], edge(reach, second, 1 - firstWhich), cuts[finger + 1] ?? 1);
      const belly = Math.sin((Math.PI * (finger + 0.5)) / FINGERS);
      const length =
        (0.012 + 0.05 * belly + 0.16 * grain(pass * 13 + finger, seed + 2) ** 2) * width;
      const valley = finger === FINGERS - 1 ? 0 : 0.06 * grain(pass * 5 + finger, seed + 5) * width;
      const tip = reach + Math.min(length, REACH * width);
      d += `C${px(tip)} ${round(lerp(from, to, 0.3))} ${px(tip)} ${round(lerp(from, to, 0.7))} ${px(reach - valley)} ${round(to)}`;
    }

    const back: [number, number][] = [];
    for (let sample = EDGE_SAMPLES - 1; sample >= 0; sample -= 1) {
      const x = lerp(start, reach, sample / EDGE_SAMPLES);
      back.push([x, edge(x, second, 1 - firstWhich)]);
    }
    for (let index = 0; index < back.length - 1; index += 1) {
      const [x, y] = back[index] ?? head;
      const [nx, ny] = back[index + 1] ?? head;
      d += `Q${px(x)} ${round(y)} ${px((x + nx) / 2)} ${round((y + ny) / 2)}`;
    }
    const tail = back[back.length - 1] ?? head;
    d += `L${px(tail[0])} ${round(tail[1])}Z`;
    parts.push(d);
  }
  return parts.length > 0 ? `path('${parts.join('')}')` : 'inset(0 100% 0 0)';
}

// ── La portada: ventana → a sangre → miniatura ───────────────────────────────

/**
 * Postura de la portada. La caja mide lo que la pantalla; se mueve con
 * `transform` (traslado en fracción de pantalla, giro y escala) y se recorta
 * con `clip-path: inset()` (porcentajes de la propia caja).
 */
export interface CoverPose {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  /** Recorte: arriba, derecha, abajo, izquierda (% de la caja). */
  inset: readonly [number, number, number, number];
  /** Radio de las esquinas, en px de pantalla. */
  radius: number;
}

export interface Viewport {
  width: number;
  height: number;
}

export interface Focal {
  x: number;
  y: number;
}

export const BLEED: CoverPose = { x: 0, y: 0, scale: 1, rotate: 0, inset: [0, 0, 0, 0], radius: 0 };

/** A partir de este ancho la portada se compone "de escritorio". Igual que en `site.css`. */
export const WIDE = 960;

/**
 * La ventana del primer pintado. Estos números están también en `site.css`
 * (así la portada ya está en su sitio antes de que llegue JavaScript):
 * media ventana en % de la pantalla, dónde queda su centro y cuánto se ladea.
 *
 * En celular la ventana espera justo bajo el pie de la pantalla: lo primero que
 * se pinta es tipografía (el LCP son los nombres, no una imagen) y la foto
 * sube y crece en cuanto el invitado empieza a bajar.
 */
export const WINDOW = {
  narrow: { halfX: 27, halfY: 17.5, centerX: 0.6, centerY: 1.23, rotate: 3 },
  wide: { halfX: 13.5, halfY: 30, centerX: 0.74, centerY: 0.52, rotate: 2 },
} as const;

/** El punto focal, lejos de los bordes: la ventana siempre cabe alrededor. */
export function safeFocal(focal: Focal | undefined): Focal {
  return { x: clamp(focal?.x ?? 0.5, 0.3, 0.7), y: clamp(focal?.y ?? 0.5, 0.32, 0.68) };
}

/** Postura inicial: una ventana centrada en el punto focal, llevada a su sitio y ladeada. */
export function windowPose(viewport: Viewport, focal: Focal): CoverPose {
  const frame = viewport.width >= WIDE ? WINDOW.wide : WINDOW.narrow;
  return {
    x: frame.centerX - focal.x,
    y: frame.centerY - focal.y,
    scale: 1,
    rotate: frame.rotate,
    inset: [
      focal.y * 100 - frame.halfY,
      100 - focal.x * 100 - frame.halfX,
      100 - focal.y * 100 - frame.halfY,
      focal.x * 100 - frame.halfX,
    ],
    radius: 2,
  };
}

export interface PipOptions {
  /** Margen a los bordes de la pantalla, en px. */
  margin?: number;
  /** Margen inferior extra (zona segura), en px. */
  bottom?: number;
}

/** Ancho de la miniatura: poco más de un cuarto de la pantalla, con topes. */
export const pipWidth = (viewport: Viewport) => clamp(viewport.width * 0.27, 92, 208);

/**
 * Postura de miniatura: un recorte 4:5 alrededor del punto focal, reducido y
 * llevado a la esquina de abajo a la derecha.
 */
export function pipPose(viewport: Viewport, focal: Focal, options: PipOptions = {}): CoverPose {
  const { width, height } = viewport;
  const margin = options.margin ?? 14;
  const thumbWidth = pipWidth(viewport);
  const thumbHeight = thumbWidth * 1.25;
  // El recorte 4:5 más grande que cabe en la pantalla, centrado en el punto focal.
  const cropWidth = Math.min(width, height * 0.8);
  const cropHeight = cropWidth * 1.25;
  const left = clamp(focal.x * width - cropWidth / 2, 0, width - cropWidth);
  const top = clamp(focal.y * height - cropHeight / 2, 0, height - cropHeight);
  const scale = thumbWidth / cropWidth;
  const cropCenterX = left + cropWidth / 2;
  const cropCenterY = top + cropHeight / 2;
  const targetX = width - margin - thumbWidth / 2;
  const targetY = height - margin - (options.bottom ?? 0) - thumbHeight / 2;
  return {
    x: (targetX - (width / 2 + (cropCenterX - width / 2) * scale)) / width,
    y: (targetY - (height / 2 + (cropCenterY - height / 2) * scale)) / height,
    scale,
    rotate: 0,
    inset: [
      (top / height) * 100,
      ((width - left - cropWidth) / width) * 100,
      ((height - top - cropHeight) / height) * 100,
      (left / width) * 100,
    ],
    radius: 3,
  };
}

export function mixPose(from: CoverPose, to: CoverPose, amount: number): CoverPose {
  const t = clamp(amount);
  return {
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t),
    scale: lerp(from.scale, to.scale, t),
    rotate: lerp(from.rotate, to.rotate, t),
    inset: [
      lerp(from.inset[0], to.inset[0], t),
      lerp(from.inset[1], to.inset[1], t),
      lerp(from.inset[2], to.inset[2], t),
      lerp(from.inset[3], to.inset[3], t),
    ],
    radius: lerp(from.radius, to.radius, t),
  };
}

const fixed = (value: number, digits: number) => Number(value.toFixed(digits));

/** La postura como estilos. El radio se divide entre la escala para que no se encoja con ella. */
export function poseStyle(pose: CoverPose): { transform: string; clipPath: string } {
  const [top, right, bottom, left] = pose.inset;
  const bleed = top + right + bottom + left < 0.01 && pose.radius < 0.05;
  return {
    transform: `translate3d(${fixed(pose.x * 100, 3)}%, ${fixed(pose.y * 100, 3)}%, 0) rotate(${fixed(pose.rotate, 2)}deg) scale(${fixed(pose.scale, 4)})`,
    clipPath: bleed
      ? 'none'
      : `inset(${fixed(top, 2)}% ${fixed(right, 2)}% ${fixed(bottom, 2)}% ${fixed(left, 2)}% round ${fixed(pose.radius / Math.max(pose.scale, 0.05), 1)}px)`,
  };
}

/**
 * La portada a lo largo de sus dos escenas. Los dos avances ya vienen de 0 a 1.
 *
 * - `grow`: la ventana crece a sangre (escena de portada).
 * - `shrink`: desde toda la pantalla se encoge a miniatura (escena de la fecha).
 *   En cuanto empieza, manda.
 */
export function coverPose(
  grow: number,
  shrink: number,
  viewport: Viewport,
  focal: Focal,
  options?: PipOptions,
): CoverPose {
  if (shrink > 0) return mixPose(BLEED, pipPose(viewport, focal, options), curve.caida(shrink));
  return mixPose(windowPose(viewport, focal), BLEED, curve.seda(grow));
}

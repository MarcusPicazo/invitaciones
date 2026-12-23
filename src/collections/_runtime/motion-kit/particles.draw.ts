import { DEAD, type ParticleField, type ParticleKind } from './particles.logic';

/**
 * Dibujo de `Particles` en un lienzo 2D. Todo son trazos vectoriales (sin
 * imágenes) y se pinta por lotes: un `fill()` por color y por escalón de
 * opacidad, no uno por partícula. Las luciérnagas usan un destello dibujado una
 * vez por color en un lienzo aparte, porque un degradado por partícula es caro.
 */

const TAU = Math.PI * 2;
/** Escalones de opacidad: bastan cuatro para que no se note el salto. */
const ALPHA_STEPS = 4;

type Context = CanvasRenderingContext2D;
type AddShape = (context: Context, field: ParticleField, index: number, dpr: number) => void;

const petal: AddShape = (context, field, index, dpr) => {
  const size = (field.size[index] as number) * dpr;
  const turn = Math.cos(field.flip[index] as number);
  // El volteo aplasta el pétalo sobre su eje; nunca llega a desaparecer.
  const width = size * 0.62 * (Math.abs(turn) < 0.2 ? (turn < 0 ? -0.2 : 0.2) : turn);
  const cos = Math.cos(field.rot[index] as number);
  const sin = Math.sin(field.rot[index] as number);
  context.setTransform(
    cos * width,
    sin * width,
    -sin * size,
    cos * size,
    (field.x[index] as number) * dpr,
    (field.y[index] as number) * dpr,
  );
  context.moveTo(0, -1);
  context.bezierCurveTo(0.95, -0.6, 0.75, 0.7, 0, 1);
  context.bezierCurveTo(-0.75, 0.7, -0.95, -0.6, 0, -1);
};

const confetti: AddShape = (context, field, index, dpr) => {
  const size = (field.size[index] as number) * dpr;
  const turn = Math.cos(field.flip[index] as number);
  const height = size * (Math.abs(turn) < 0.15 ? 0.15 : turn);
  const cos = Math.cos(field.rot[index] as number);
  const sin = Math.sin(field.rot[index] as number);
  context.setTransform(
    cos * size,
    sin * size,
    -sin * height,
    cos * height,
    (field.x[index] as number) * dpr,
    (field.y[index] as number) * dpr,
  );
  context.rect(-0.5, -0.32, 1, 0.64);
};

const star: AddShape = (context, field, index, dpr) => {
  const size = field.size[index] as number;
  const x = field.x[index] as number;
  const y = field.y[index] as number;
  if (size < 1.5) {
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.moveTo(x + size, y);
    context.arc(x, y, size, 0, TAU);
    return;
  }
  // Las grandes son un destello de cuatro puntas.
  const reach = size * 2.6 * dpr;
  const cos = Math.cos(field.rot[index] as number) * reach;
  const sin = Math.sin(field.rot[index] as number) * reach;
  context.setTransform(cos, sin, -sin, cos, x * dpr, y * dpr);
  context.moveTo(0, -1);
  context.quadraticCurveTo(0.1, -0.1, 1, 0);
  context.quadraticCurveTo(0.1, 0.1, 0, 1);
  context.quadraticCurveTo(-0.1, 0.1, -1, 0);
  context.quadraticCurveTo(-0.1, -0.1, 0, -1);
};

/** Aro de la burbuja (dos círculos con relleno par-impar) y su brillo. */
const bubble: AddShape = (context, field, index) => {
  const radius = field.size[index] as number;
  const x = field.x[index] as number;
  const y = field.y[index] as number;
  const rim = Math.max(0.8, radius * 0.09);
  context.moveTo(x + radius, y);
  context.arc(x, y, radius, 0, TAU);
  context.moveTo(x + radius - rim, y);
  context.arc(x, y, radius - rim, 0, TAU);
  const shine = radius * 0.2;
  context.moveTo(x - radius * 0.38 + shine, y - radius * 0.4);
  context.arc(x - radius * 0.38, y - radius * 0.4, shine, 0, TAU);
};

const bubbleBody: AddShape = (context, field, index) => {
  const radius = field.size[index] as number;
  const x = field.x[index] as number;
  const y = field.y[index] as number;
  context.moveTo(x + radius, y);
  context.arc(x, y, radius, 0, TAU);
};

const SHAPES: Record<Exclude<ParticleKind, 'fireflies'>, AddShape> = {
  petals: petal,
  confetti,
  stars: star,
  bubbles: bubble,
};

/** Destello suave de un color, dibujado una sola vez. */
function glowSprite(color: string): HTMLCanvasElement | null {
  const size = 64;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const context = sprite.getContext('2d');
  if (!context) return null;
  const half = size / 2;
  const halo = context.createRadialGradient(half, half, 0, half, half, half);
  halo.addColorStop(0, 'rgba(255,255,255,1)');
  halo.addColorStop(0.14, 'rgba(255,255,255,0.85)');
  halo.addColorStop(0.4, 'rgba(255,255,255,0.22)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = halo;
  context.fillRect(0, 0, size, size);
  // Tiñe el destello con el color, conservando su transparencia.
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, size, size);
  // Y un corazón casi blanco, como una luz de verdad.
  context.globalCompositeOperation = 'lighter';
  const core = context.createRadialGradient(half, half, 0, half, half, size * 0.12);
  core.addColorStop(0, 'rgba(255,255,255,0.85)');
  core.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = core;
  context.fillRect(0, 0, size, size);
  return sprite;
}

export type Painter = (field: ParticleField, dpr: number) => void;

/** Prepara el dibujo de un tipo de partícula con una paleta ya resuelta a colores CSS. */
export function createPainter(
  context: Context,
  kind: ParticleKind,
  colors: readonly string[],
): Painter {
  const sprites = kind === 'fireflies' ? colors.map(glowSprite) : [];
  let steps = new Uint8Array(0);

  const fillBatches = (
    field: ParticleField,
    dpr: number,
    from: number,
    to: number,
    add: AddShape,
    rule: CanvasFillRule,
    opacity: number,
  ) => {
    for (let color = 0; color < colors.length; color += 1) {
      context.fillStyle = colors[color] as string;
      for (let step = 1; step <= ALPHA_STEPS; step += 1) {
        let open = false;
        for (let index = from; index < to; index += 1) {
          if (steps[index] !== step || field.color[index] !== color) continue;
          if (!open) {
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            context.beginPath();
            open = true;
          }
          add(context, field, index, dpr);
        }
        if (!open) continue;
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
        context.globalAlpha = (step / ALPHA_STEPS) * opacity;
        context.fill(rule);
      }
    }
  };

  const dust: AddShape = (target, field, index) => {
    const side = (field.size[index] as number) * (1 + (field.glow[index] as number) * 0.9);
    target.rect(
      (field.x[index] as number) - side / 2,
      (field.y[index] as number) - side / 2,
      side,
      side,
    );
  };

  return (field, dpr) => {
    if (steps.length !== field.capacity) steps = new Uint8Array(field.capacity);
    for (let index = 0; index < field.capacity; index += 1) {
      const alpha = field.state[index] === DEAD ? 0 : (field.alpha[index] as number);
      steps[index] = alpha <= 0.04 ? 0 : Math.min(ALPHA_STEPS, Math.ceil(alpha * ALPHA_STEPS));
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);

    const dustStart = field.ambient + field.burst;

    if (kind === 'fireflies') {
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let index = 0; index < dustStart; index += 1) {
        if (steps[index] === 0) continue;
        const sprite = sprites[field.color[index] as number];
        if (!sprite) continue;
        const reach = (field.size[index] as number) * (5 + (field.glow[index] as number) * 2);
        context.globalAlpha = field.alpha[index] as number;
        context.drawImage(
          sprite,
          (field.x[index] as number) - reach,
          (field.y[index] as number) - reach,
          reach * 2,
          reach * 2,
        );
      }
    } else {
      if (kind === 'bubbles') fillBatches(field, dpr, 0, dustStart, bubbleBody, 'nonzero', 0.14);
      fillBatches(
        field,
        dpr,
        0,
        dustStart,
        SHAPES[kind],
        kind === 'bubbles' ? 'evenodd' : 'nonzero',
        1,
      );
    }

    if (field.dust > 0) {
      fillBatches(field, dpr, dustStart, field.capacity, dust, 'nonzero', 1);
    }

    context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1;
  };
}

/** Resuelve `var(--color)` y `currentColor` contra el elemento: el lienzo solo entiende colores finales. */
export function resolveColors(element: Element, colors: readonly string[]): string[] {
  const style = window.getComputedStyle(element);
  const resolved = colors
    .map((color) => {
      const value = color.trim();
      const variable = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(value);
      if (variable) {
        return style.getPropertyValue(variable[1] as string).trim() || (variable[2] ?? '').trim();
      }
      return value.toLowerCase() === 'currentcolor' ? style.color : value;
    })
    .filter(Boolean);
  return resolved.length > 0 ? resolved : [style.color || '#000'];
}

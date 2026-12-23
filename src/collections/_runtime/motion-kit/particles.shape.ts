import {
  EMPTY_SHAPE,
  pointsFromAlpha,
  SHAPE_POINT_BUDGET,
  type ShapeSample,
} from './particles.logic';

/**
 * Convierte un texto (monograma, nombres) o un trazo SVG en los puntos que
 * `Particles.formShape` necesita. Lo dibuja en un lienzo fuera de pantalla y
 * lee sus píxeles; no toca el documento.
 *
 * Es trabajo pesado (una sola vez): impórtalo con `import()` dinámico justo
 * antes de usarlo.
 *
 * ```ts
 * const { sampleShape } = await import('…/motion-kit/particles.shape');
 * await document.fonts.load('600 64px "Bodoni Moda"'); // la fuente debe estar cargada
 * const shape = sampleShape({ text: 'S & M', fontFamily: '"Bodoni Moda"', fontWeight: 600 }, 3000);
 * particles.current?.formShape(shape);
 * ```
 */
export type ShapeSource =
  | {
      /** Texto a dibujar. Admite saltos de línea (`\n`). */
      text: string;
      /** Familia tipográfica CSS. Por defecto, serif. */
      fontFamily?: string;
      fontWeight?: number | string;
      fontStyle?: 'normal' | 'italic';
    }
  | {
      /** Atributo `d` de un `<path>` SVG. */
      path: string;
      /** `viewBox` del SVG de donde sale el trazo: `[minX, minY, ancho, alto]`. */
      viewBox: readonly [number, number, number, number];
      /** Si se indica, el trazo se dibuja como línea de este grosor en vez de relleno. */
      strokeWidth?: number;
    };

/** Lado mayor del lienzo de muestreo: da de sobra para 6,000 puntos. */
const RASTER_SIZE = 384;
const FONT_SIZE = 160;
const LINE_HEIGHT = 1.08;

export function sampleShape(source: ShapeSource, maxPoints: number): ShapeSample {
  if (typeof document === 'undefined') return EMPTY_SHAPE;
  const isMobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
  const limit = Math.min(
    Math.max(0, Math.floor(maxPoints)),
    isMobile ? SHAPE_POINT_BUDGET.mobile : SHAPE_POINT_BUDGET.desktop,
  );
  if (limit === 0) return EMPTY_SHAPE;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return EMPTY_SHAPE;

  if ('text' in source) {
    const lines = source.text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) return EMPTY_SHAPE;
    const font = `${source.fontStyle ?? 'normal'} ${source.fontWeight ?? 400} ${FONT_SIZE}px ${
      source.fontFamily ?? 'serif'
    }`;
    context.font = font;
    const textWidth = Math.max(...lines.map((line) => context.measureText(line).width), 1);
    const textHeight = lines.length * FONT_SIZE * LINE_HEIGHT;
    // Margen generoso: las itálicas y las astas se salen de la caja medida.
    const pad = FONT_SIZE * 0.35;
    const scale = Math.min(1, RASTER_SIZE / Math.max(textWidth + pad * 2, textHeight + pad * 2));
    canvas.width = Math.ceil((textWidth + pad * 2) * scale);
    canvas.height = Math.ceil((textHeight + pad * 2) * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.font = font;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#000';
    lines.forEach((line, index) => {
      context.fillText(line, pad + textWidth / 2, pad + (index + 0.5) * FONT_SIZE * LINE_HEIGHT);
    });
  } else {
    const [minX, minY, boxWidth, boxHeight] = source.viewBox;
    if (boxWidth <= 0 || boxHeight <= 0) return EMPTY_SHAPE;
    const scale = RASTER_SIZE / Math.max(boxWidth, boxHeight);
    canvas.width = Math.ceil(boxWidth * scale);
    canvas.height = Math.ceil(boxHeight * scale);
    context.setTransform(scale, 0, 0, scale, -minX * scale, -minY * scale);
    const path = new Path2D(source.path);
    if (source.strokeWidth) {
      context.lineWidth = source.strokeWidth;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = '#000';
      context.stroke(path);
    } else {
      context.fillStyle = '#000';
      context.fill(path);
    }
  }

  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  return pointsFromAlpha(image.data, image.width, image.height, limit);
}

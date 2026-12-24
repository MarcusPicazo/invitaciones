import { clamp } from './easings';

/**
 * Texturas de fondo generadas: un SVG pequeño con ruido (`feTurbulence`) que el
 * navegador pinta una vez y repite como máscara. Sin imágenes, sin lienzos, sin
 * repintar al hacer scroll. Todo es puro: la misma semilla da el mismo dibujo.
 */
export const TEXTURE_KINDS = ['grain', 'paper', 'ink', 'noise'] as const;
export type TextureKind = (typeof TEXTURE_KINDS)[number];

export function isTextureKind(value: unknown): value is TextureKind {
  return typeof value === 'string' && (TEXTURE_KINDS as readonly string[]).includes(value);
}

/** Lado de la loseta (px) y opacidad por defecto de cada textura. */
export const TEXTURE_DEFAULTS: Record<TextureKind, { tile: number; opacity: number }> = {
  /** Grano fino de película. */
  grain: { tile: 180, opacity: 0.16 },
  /** Fibras de papel: hebras horizontales sobre grano. */
  paper: { tile: 320, opacity: 0.14 },
  /** Manchas de tinta o acuarela: charcos grandes de borde irregular. */
  ink: { tile: 640, opacity: 0.12 },
  /** Motas sueltas: polvo, estática, piedra. */
  noise: { tile: 220, opacity: 0.3 },
};

const seedValue = (seed: number | undefined) =>
  Math.round(clamp(Number.isFinite(seed) ? (seed as number) : 7, 0, 9999));

/** Canal alfa = ruido con contraste: `gain` lo estira alrededor del gris medio. */
const alphaFromNoise = (gain: number, lift = 0) =>
  `<feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${gain} 0 0 0 ${Number((0.5 - gain / 2 + lift).toFixed(3))}"/>`;

function filterFor(kind: TextureKind, seed: number): string {
  switch (kind) {
    case 'grain':
      return `<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${seed}" stitchTiles="stitch"/>${alphaFromNoise(2.6)}`;
    case 'paper':
      return (
        `<feTurbulence type="fractalNoise" baseFrequency="0.012 0.55" numOctaves="2" seed="${seed}" stitchTiles="stitch" result="fibers"/>` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="${seed + 11}" stitchTiles="stitch" result="tooth"/>` +
        `<feComposite in="fibers" in2="tooth" operator="arithmetic" k2="0.62" k3="0.38"/>${alphaFromNoise(3.2)}`
      );
    case 'ink':
      return (
        `<feTurbulence type="fractalNoise" baseFrequency="0.009" numOctaves="4" seed="${seed}" stitchTiles="stitch"/>${alphaFromNoise(3.4)}` +
        `<feComponentTransfer><feFuncA type="table" tableValues="0 0 0.06 0.3 0.78 0.92 1"/></feComponentTransfer>`
      );
    case 'noise':
      return (
        `<feTurbulence type="turbulence" baseFrequency="0.62" numOctaves="1" seed="${seed}" stitchTiles="stitch"/>${alphaFromNoise(2.2, -0.12)}` +
        `<feComponentTransfer><feFuncA type="discrete" tableValues="0 0 0.35 1"/></feComponentTransfer>`
      );
  }
}

/** El SVG de la loseta: negro con el ruido en el canal alfa (para usarlo de máscara). */
export function textureSvg(kind: TextureKind, tile?: number, seed?: number): string {
  const size = Math.round(clamp(tile ?? TEXTURE_DEFAULTS[kind].tile, 64, 1024));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
    `<filter id="t" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">${filterFor(kind, seedValue(seed))}</filter>` +
    `<rect width="100%" height="100%" filter="url(#t)"/></svg>`
  );
}

const cache = new Map<string, string>();

/** La loseta como `url("data:…")`, lista para `mask-image`. Se genera una sola vez por variante. */
export function textureUri(kind: TextureKind, tile?: number, seed?: number): string {
  const key = `${kind}|${tile ?? ''}|${seed ?? ''}`;
  let uri = cache.get(key);
  if (!uri) {
    uri = `url("data:image/svg+xml,${encodeURIComponent(textureSvg(kind, tile, seed))}")`;
    cache.set(key, uri);
  }
  return uri;
}

/** Opacidad de la capa: la pedida o la propia de la textura, entre 0 y 1. */
export const textureOpacity = (kind: TextureKind, wanted: number | undefined) =>
  clamp(Number.isFinite(wanted) ? (wanted as number) : TEXTURE_DEFAULTS[kind].opacity);

import type { CSSProperties } from 'react';

import { crownGems, crownPaths, seeded } from './geometry';

/**
 * Arte de Corona de Luz: todo es SVG propio, hecho de líneas y puntos de luz
 * (nada de clip-art ni fotos). Los colores salen de la paleta por CSS.
 */

const STILL = crownPaths();
const GEMS = crownGems();

/** Destello de cuatro puntas, centrado en el origen, de radio `r`. */
export const glintPath = (r: number, x = 0, y = 0) => {
  const k = r * 0.14;
  return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
};

/**
 * La corona quieta, en la postura de reposo. Coincide con lo que dibuja el
 * lienzo de `Crown` (misma escala y centro), así que al encenderse no salta.
 */
export function CrownStill({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `cdl-still ${className}` : 'cdl-still'}
      viewBox="-139 -93 278 222"
      aria-hidden="true"
      focusable="false"
    >
      <path className="cdl-still__back" d={STILL.back} />
      <path className="cdl-still__halo" d={STILL.front} />
      <path className="cdl-still__front" d={STILL.front} />
      {GEMS.map((gem, index) => (
        <path
          key={index}
          className="cdl-still__gem"
          d={glintPath(4 + gem.glow * 7, gem.x, gem.y)}
          opacity={gem.glow}
        />
      ))}
    </svg>
  );
}

/** Adorno de sección: un destello entre dos líneas finas. */
export function Glint({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `cdl-glint ${className}` : 'cdl-glint'}
      viewBox="-60 -12 120 24"
      aria-hidden="true"
      focusable="false"
    >
      <path className="cdl-glint__line" d="M-58 0H-16M16 0H58" />
      <path className="cdl-glint__star" d={glintPath(11)} />
    </svg>
  );
}

/** Arte del retrato cuando no hay foto: un arco de luz con su destello. */
export function PortraitArt() {
  return (
    <svg
      className="cdl-plate"
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="cdl-plate__bg" width="400" height="500" />
      <circle className="cdl-plate__bokeh" cx="200" cy="230" r="150" />
      <circle className="cdl-plate__bokeh" cx="200" cy="230" r="92" />
      <path
        className="cdl-plate__line"
        d="M70 500V250a130 130 0 0 1 260 0v250M104 500V256a96 96 0 0 1 192 0v244"
      />
      <path className="cdl-plate__star" d={glintPath(46, 200, 232)} />
      <path className="cdl-plate__star" d={glintPath(12, 132, 150)} />
      <path className="cdl-plate__star" d={glintPath(9, 282, 128)} />
    </svg>
  );
}

export const PLATE_COUNT = 8;

/**
 * Lámina de la colección para galería y álbum: luces de salón desenfocadas,
 * aros y destellos. Cada índice da una composición distinta, siempre la misma.
 */
export function Plate({ index, title }: { index: number; title?: string }) {
  const random = seeded(31 + index * 17);
  const bokeh = Array.from({ length: 7 }, () => ({
    cx: Math.round(random() * 400),
    cy: Math.round(random() * 500),
    r: Math.round(26 + random() * 70),
  }));
  const stars = Array.from({ length: 5 }, () =>
    glintPath(
      Math.round(6 + random() * 20),
      Math.round(40 + random() * 320),
      Math.round(40 + random() * 420),
    ),
  );
  const cx = Math.round(120 + random() * 160);
  const cy = Math.round(170 + random() * 160);
  return (
    <svg
      className="cdl-plate"
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect className="cdl-plate__bg" width="400" height="500" />
      {bokeh.map((light, key) => (
        <circle key={key} className="cdl-plate__bokeh" {...light} />
      ))}
      {[150, 104, 62].map((r) => (
        <circle key={r} className="cdl-plate__line" cx={cx} cy={cy} r={r} />
      ))}
      <path className="cdl-plate__star" d={stars.join('')} />
    </svg>
  );
}

/** Trozos de la cúpula de vidrio (apertura "cúpula"): polígonos y hacia dónde vuelan. */
const SHARDS: readonly { points: string; x: number; y: number; turn: number }[] = [
  { points: '100,8 62,34 100,70', x: -30, y: -90, turn: -50 },
  { points: '100,8 138,34 100,70', x: 34, y: -96, turn: 44 },
  { points: '62,34 28,84 100,70', x: -84, y: -52, turn: -80 },
  { points: '138,34 172,84 100,70', x: 88, y: -46, turn: 70 },
  { points: '28,84 16,150 76,128 100,70', x: -110, y: 6, turn: -40 },
  { points: '172,84 184,150 124,128 100,70', x: 112, y: 12, turn: 52 },
  { points: '100,70 76,128 124,128', x: 4, y: -30, turn: 120 },
  { points: '16,150 16,196 70,196 76,128', x: -88, y: 84, turn: -64 },
  { points: '184,150 184,196 130,196 124,128', x: 92, y: 90, turn: 58 },
  { points: '76,128 70,196 130,196 124,128', x: -6, y: 120, turn: 24 },
];

/**
 * Cúpula de vidrio que guarda la corona en la llegada (variante de apertura).
 * Al entrar, cada trozo vuela hacia su lado: lo mueve `invitation.css` con el
 * avance de la apertura.
 */
export function Dome() {
  return (
    <svg className="cdl-dome" viewBox="0 0 200 204" aria-hidden="true" focusable="false">
      {SHARDS.map((shard, index) => (
        <polygon
          key={index}
          className="cdl-dome__shard"
          points={shard.points}
          style={
            {
              '--cdl-sx': `${shard.x}px`,
              '--cdl-sy': `${shard.y}px`,
              '--cdl-st': `${shard.turn}deg`,
            } as CSSProperties
          }
        />
      ))}
      <path className="cdl-dome__base" d="M6 198H194" />
    </svg>
  );
}

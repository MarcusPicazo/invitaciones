import type { CSSProperties } from 'react';

/**
 * Arte de Neón Dulce: garabatos de neón, stickers y láminas de muestra. Todo es
 * SVG propio, decorativo (`aria-hidden`) y sin filtros: el brillo del neón son
 * tres trazos del mismo dibujo (halo ancho, tubo de color y centro claro).
 */

/** Dibujos en un lienzo de 100 × 100. Los primeros cuatro son figuras cerradas. */
export const DOODLES = {
  heart: 'M50 84C20 62 10 44 18 30c8-14 26-12 32 2c6-14 24-16 32-2c8 14-2 32-32 54Z',
  star: 'M50 12 61 38 89 40 67 58 74 86 50 71 26 86 33 58 11 40 39 38Z',
  bolt: 'M58 8 26 54h20l-8 38 36-50H53Z',
  spark: 'M50 10c4 28 12 36 40 40c-28 4-36 12-40 40c-4-28-12-36-40-40c28-4 36-12 40-40Z',
  cherry:
    'M34 58a12 12 0 1 0 .1 0M68 64a12 12 0 1 0 .1 0M36 58c4-22 16-36 36-44M66 64c-2-20 0-36 6-50',
  smile: 'M50 12a38 38 0 1 0 .1 0M37 40v8M63 40v8M32 60c8 12 28 12 36 0',
  disco:
    'M50 24a31 31 0 1 0 .1 0M19 55h62M24 40h52M24 70h52M50 24v62M35 28c-8 16-8 38 0 54M65 28c8 16 8 38 0 54M50 24V8',
  tape: 'M14 28h72v46H14ZM32 44a7 7 0 1 0 .1 0M68 44a7 7 0 1 0 .1 0M39 51h22M28 74l6-10h32l6 10',
} as const;

export type DoodleName = keyof typeof DOODLES;

export const DOODLE_NAMES = Object.keys(DOODLES) as DoodleName[];

const CLOSED: readonly DoodleName[] = ['heart', 'star', 'bolt', 'spark'];

/** Los tres trazos de un tubo de neón. */
function Tube({ d }: { d: string }) {
  return (
    <>
      <path className="nd-neon__halo" d={d} />
      <path className="nd-neon__tube" d={d} />
      <path className="nd-neon__core" d={d} />
    </>
  );
}

/** Un garabato de neón. `tone` elige el color del tubo (1 o 2). */
export function Neon({
  name,
  tone = 1,
  className,
}: {
  name: DoodleName;
  tone?: 1 | 2;
  className?: string;
}) {
  return (
    <svg
      className={className ? `nd-neon ${className}` : 'nd-neon'}
      data-tone={tone}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <Tube d={DOODLES[name]} />
    </svg>
  );
}

/**
 * Un sticker troquelado: las figuras cerradas son el sticker mismo; los demás
 * dibujos van sobre un círculo de color. El borde blanco es el troquel.
 */
export function StickerArt({ name, tone }: { name: DoodleName; tone: number }) {
  const closed = CLOSED.includes(name);
  return (
    <svg
      className="nd-stk"
      data-tone={tone % 4}
      viewBox="-8 -8 116 116"
      aria-hidden="true"
      focusable="false"
    >
      <path className="nd-stk__cut" d={closed ? DOODLES[name] : 'M50 4a46 46 0 1 0 .1 0Z'} />
      {closed ? (
        <path className="nd-stk__shine" d="M30 34c4-8 10-10 16-8" />
      ) : (
        <path className="nd-stk__ink" d={DOODLES[name]} transform="translate(19 19) scale(.62)" />
      )}
    </svg>
  );
}

/** Cuántas láminas de muestra distintas hay. */
export const PLATE_COUNT = 12;

/**
 * Lámina de muestra: un cartel de neón distinto según `index`. Ocupa el lugar
 * de una foto mientras el anfitrión no sube las suyas. Con `title` se anuncia
 * como imagen; sin él es decorativa.
 */
export function Plate({ index, title }: { index: number; title?: string }) {
  const name = DOODLE_NAMES[index % DOODLE_NAMES.length] as DoodleName;
  const turn = ((index * 37) % 50) - 25;
  const side = index % 3;
  return (
    <svg
      className="nd-plate"
      data-tone={index % 4}
      viewBox="0 0 80 100"
      preserveAspectRatio="xMidYMid slice"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect className="nd-plate__bg" width="80" height="100" />
      <circle className="nd-plate__blob" cx={side * 30 + 10} cy={index % 2 ? 24 : 78} r="34" />
      <path className="nd-plate__rule" d={index % 2 ? 'M8 90h64M8 94h36' : 'M8 8h64M36 12h36'} />
      <g
        className="nd-neon"
        data-tone={index % 2 ? 2 : 1}
        transform={`translate(${12 + side * 4} ${20 + (index % 4) * 3}) scale(.56) rotate(${turn} 50 50)`}
      >
        <Tube d={DOODLES[name]} />
      </g>
    </svg>
  );
}

/** La lámina secreta: un destello grande con dos pequeños. */
export function SecretArt() {
  return (
    <svg
      className="nd-neon nd-secret__art"
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <g data-tone="2" className="nd-neon">
        <Tube d={DOODLES.spark} />
      </g>
      <g className="nd-neon" data-tone="1" transform="translate(62 2) scale(.3)">
        <Tube d={DOODLES.star} />
      </g>
      <g className="nd-neon" data-tone="1" transform="translate(4 66) scale(.26)">
        <Tube d={DOODLES.heart} />
      </g>
    </svg>
  );
}

/**
 * El letrero grande: el número de la fiesta ("16" o "XV") en tubos de neón,
 * rodeado de garabatos. Es el arte de la portada cuando no hay foto ni video.
 */
export function SignArt({ number, className }: { number: string; className?: string }) {
  return (
    <div className={className ? `nd-sign ${className}` : 'nd-sign'} aria-hidden="true">
      <span className="nd-sign__ring" />
      <span className="nd-sign__number nd-lit">{number}</span>
      <Neon name="heart" tone={2} className="nd-sign__doodle nd-sign__doodle--a" />
      <Neon name="star" tone={1} className="nd-sign__doodle nd-sign__doodle--b" />
      <Neon name="bolt" tone={2} className="nd-sign__doodle nd-sign__doodle--c" />
      <Neon name="spark" tone={1} className="nd-sign__doodle nd-sign__doodle--d" />
    </div>
  );
}

/** Variables de posición de un adorno. */
export const place = (x: number, y: number, turn = 0): CSSProperties =>
  ({ '--x': x, '--y': y, '--r': `${turn}deg` }) as CSSProperties;

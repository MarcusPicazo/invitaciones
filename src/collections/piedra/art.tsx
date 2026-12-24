import type { ReactNode } from 'react';

import { archPath, FLOOR_Y, VIEW, voussoirPath, wallPath } from './geometry';

/**
 * Ilustraciones de Piedra: arcos de cantera, el monograma en bajorrelieve y las
 * viñetas de muestra. Todo es SVG en línea y toma sus colores de `theme.css`
 * (clases `pd-a-*`), así cambia con la paleta. La luz "volumétrica" son
 * gradientes y polígonos translúcidos: ningún filtro.
 */

const HOLE = archPath();
const WALL = wallPath(HOLE, FLOOR_Y);
const VOUSSOIRS = voussoirPath();

/**
 * Un muro con su arco calado. Ocupa a su contenedor y desborda a propósito
 * (`overflow: visible`): el paño de piedra sigue más allá del lienzo, así al
 * acercarse la cámara nunca se le ve el borde.
 */
export function ArchWall({ rank, className }: { rank: 1 | 2 | 3; className?: string }) {
  return (
    <svg
      className={className ? `pd-arch ${className}` : 'pd-arch'}
      data-arch={rank}
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <path className="pd-a-wall" fillRule="evenodd" d={WALL} />
      <path className="pd-a-joint" d={VOUSSOIRS} />
      <path className="pd-a-rim-dark" d={HOLE} transform="translate(3 2)" />
      <path className="pd-a-rim-light" d={HOLE} transform="translate(-2 -2)" />
      <path className="pd-a-base" d={`M-1000 ${FLOOR_Y}H1600`} />
    </svg>
  );
}

/** Los haces de luz que caen en diagonal: gradientes recortados, sin filtros. */
export function Beams({ className }: { className?: string }) {
  return (
    <span className={className ? `pd-beams ${className}` : 'pd-beams'} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

/**
 * El monograma en bajorrelieve: tres capas iguales (luz, sombra y cara). La luz
 * y la sombra se desplazan en sentidos opuestos según `--mk-tilt-x/y` (puntero
 * o giroscopio, las escribe `Tilt`) o según `data-light` (un toque): eso es
 * todo el "3D". Decorativo: quien lo usa le pone nombre accesible si hace falta.
 */
export function Monogram({ initials }: { initials: string[] }) {
  const text = initials.join(' · ');
  const layer = (name: string): ReactNode => (
    <g className={`pd-m-${name}`}>
      <circle cx="60" cy="60" r="51" />
      <circle className="pd-m-thin" cx="60" cy="60" r="45.5" />
      <text x="60" y="61.5" textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
  return (
    <span className="pd-mono" data-long={initials.length > 1 ? undefined : ''}>
      <span className="pd-mono-sheen" />
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        {layer('light')}
        {layer('shadow')}
        {layer('face')}
      </svg>
    </span>
  );
}

// ── Viñetas ─────────────────────────────────────────────────────────────────

const W = 300;
const H = 400;
const frame = (children: ReactNode, tint: number) => (
  <svg
    className="pd-art"
    data-tint={tint % 3}
    viewBox={`0 0 ${W} ${H}`}
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <rect className="pd-a-air" width={W} height={H} />
    {children}
  </svg>
);

/** Enfilada: tres arcos uno dentro del otro, con la luz al fondo. */
function Enfilade() {
  const arches = [
    { w: 236, h: 330, tone: 3 },
    { w: 150, h: 222, tone: 2 },
    { w: 92, h: 146, tone: 1 },
  ];
  const floor = 372;
  return (
    <>
      <path className="pd-a-glow" d={`M0 ${floor}H${W}V${H}H0Z`} />
      {arches.map(({ w, h, tone }, index) => {
        const hole = archPath(w, h, W / 2, floor - h / 2);
        const prev = arches[index - 1];
        const outer = prev
          ? archPath(prev.w, prev.h, W / 2, floor - prev.h / 2)
          : `M0 0H${W}V${H}H0Z`;
        return (
          <g key={index}>
            <path className="pd-a-wall" data-tone={tone} fillRule="evenodd" d={outer + hole} />
            <path className="pd-a-rim-light" d={hole} />
          </g>
        );
      })}
      <path
        className="pd-a-ray"
        d={`M${W / 2 - 46} ${floor}L${W / 2 + 46} ${floor}L${W} ${H}H0Z`}
      />
    </>
  );
}

/** Arcada: tres arcos en fila y la luz que cae en diagonal. */
function Arcade() {
  const holes = [58, 150, 242].map((cx) => archPath(70, 210, cx, 245)).join('');
  return (
    <>
      <path className="pd-a-wall" data-tone="2" fillRule="evenodd" d={`M0 0H${W}V350H0Z${holes}`} />
      <path className="pd-a-joint" d="M0 96H300M0 62H300" />
      <path className="pd-a-floor" d="M0 350H300V400H0Z" />
      {[58, 150, 242].map((cx) => (
        <path
          key={cx}
          className="pd-a-ray"
          d={`M${cx - 35} 350L${cx + 35} 350L${cx + 95} 400H${cx + 5}Z`}
        />
      ))}
    </>
  );
}

/** Columna: fuste estriado, capitel y basa. */
function Column() {
  return (
    <>
      <path className="pd-a-wall" data-tone="1" d="M0 0H300V400H0Z" />
      <path className="pd-a-ray" d="M190 0H300V260L120 400H40Z" />
      <path className="pd-a-wall" data-tone="3" d="M104 44H196V352H104Z" />
      <path className="pd-a-joint" d="M122 44V352M141 44V352M159 44V352M178 44V352" />
      <path
        className="pd-a-wall"
        data-tone="2"
        d="M84 20H216V44H84ZM92 352H208V372H92ZM76 372H224V400H76Z"
      />
      <path className="pd-a-rim-light" d="M104 44V352M84 20V44M92 352V372" />
    </>
  );
}

/** Óculo: un círculo de luz en la bóveda y su mancha en el piso. */
function Oculus() {
  return (
    <>
      <path className="pd-a-wall" data-tone="3" d="M0 0H300V400H0Z" />
      <circle className="pd-a-wall" data-tone="2" cx="150" cy="150" r="118" />
      <circle className="pd-a-wall" data-tone="1" cx="150" cy="150" r="84" />
      <circle className="pd-a-air" cx="150" cy="150" r="46" />
      <circle className="pd-a-rim-light" cx="150" cy="150" r="46" />
      <path className="pd-a-ray" d="M104 150L196 150L250 400H90Z" />
      <ellipse className="pd-a-glow" cx="172" cy="372" rx="70" ry="16" />
    </>
  );
}

/** Escalinata: los peldaños suben hacia una puerta de medio punto. */
function Stair() {
  const door = archPath(96, 190, 150, 175);
  const steps = Array.from({ length: 6 }, (_, index) => {
    const y = 270 + index * 22;
    const inset = 60 - index * 12;
    return `M${inset} ${y}H${W - inset}V${y + 22}H${inset}Z`;
  }).join('');
  return (
    <>
      <path className="pd-a-wall" data-tone="2" fillRule="evenodd" d={`M0 0H300V270H0Z${door}`} />
      <path className="pd-a-rim-light" d={door} />
      <path className="pd-a-floor" d={steps} />
      <path className="pd-a-joint" d={steps} />
      <path className="pd-a-ray" d="M102 270L198 270L240 400H60Z" />
    </>
  );
}

const VIGNETTES = [Enfilade, Arcade, Column, Oculus, Stair];

/** Viñeta de muestra: una de cinco escenas de arquitectura, según `index`. */
export function SampleArt({ index }: { index: number }) {
  const Vignette = VIGNETTES[Math.abs(index) % VIGNETTES.length] ?? Enfilade;
  return frame(<Vignette />, index);
}

/** Arte de la portada cuando el anfitrión no sube foto del lugar: la enfilada. */
export function CoverArt() {
  return frame(<Enfilade />, 0);
}

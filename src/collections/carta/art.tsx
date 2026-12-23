import { useId, type CSSProperties, type ReactNode, type Ref } from 'react';

import { WAX_SEAL } from './wax';

/**
 * Ilustraciones de Carta: el sello de lacre, la rúbrica de tinta, el timbre, el
 * matasellos y los dibujos a tinta de las polaroids. Todo es SVG en línea que
 * toma sus colores de las variables de la colección; nada es una foto.
 */

/**
 * Sello de lacre con el monograma. La silueta (`.ca-seal-wax`) es la que
 * MorphSVG deforma: su `d` de reposo ya es el sello formado, así que sin
 * JavaScript se ve completo.
 */
export function Seal({
  initials,
  className,
  waxRef,
}: {
  initials: string[];
  className?: string;
  waxRef?: Ref<SVGPathElement>;
}) {
  return (
    <svg
      className={className ? `ca-seal ${className}` : 'ca-seal'}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <path ref={waxRef} className="ca-seal-wax" d={WAX_SEAL} />
      <g className="ca-seal-emboss">
        <circle className="ca-seal-dark" cx="60" cy="60.8" r="38" />
        <circle className="ca-seal-light" cx="60" cy="59.4" r="38" />
        <circle className="ca-seal-dark" cx="60" cy="60" r="33.5" strokeDasharray="1.2 3.4" />
        <text className="ca-seal-mono" x="60" y="61" textAnchor="middle" dominantBaseline="central">
          {initials.join('')}
        </text>
        <path className="ca-seal-light" d="M22 50C27 33 41 21 58 19" />
      </g>
    </svg>
  );
}

/** Rúbrica de tinta: un trazo de pluma que se dibuja al asomarse. */
export function Flourish({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `ca-ink ${className}` : 'ca-ink'}
      viewBox="0 0 240 28"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 17c30-13 52-13 66-3s-9 14-15 5 13-15 41-13 46 13 76 10 44-9 64-11" />
    </svg>
  );
}

/** Timbre postal con el monograma: el borde dentado se recorta en CSS. */
export function Stamp({ initials }: { initials: string[] }) {
  return (
    <span className="ca-stamp" aria-hidden="true">
      <svg viewBox="0 0 60 72" focusable="false">
        <rect x="5" y="5" width="50" height="62" />
        <path d="M12 52c6-5 12-5 18 0s12 5 18 0M12 58c6-5 12-5 18 0s12 5 18 0" />
        <text x="30" y="31" textAnchor="middle" dominantBaseline="central">
          {initials.join('')}
        </text>
      </svg>
    </span>
  );
}

/** Matasellos: la fecha en cifras dentro de un círculo, con sus líneas onduladas. */
export function Postmark({
  date,
  legend,
  className,
}: {
  date: string;
  legend: string;
  className?: string;
}) {
  const arcId = useId();
  return (
    <svg
      className={className ? `ca-postmark ${className}` : 'ca-postmark'}
      viewBox="0 0 220 110"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <path id={arcId} d="M19 55a36 36 0 0 1 72 0" />
      </defs>
      <circle cx="55" cy="55" r="48" />
      <circle cx="55" cy="55" r="30" />
      <text className="ca-postmark-legend">
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
          {legend}
        </textPath>
      </text>
      <text
        className="ca-postmark-date"
        x="55"
        y="57"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {date}
      </text>
      <path d="M108 31c12-7 24 7 36 0s24 7 36 0 24 7 36 0M108 47c12-7 24 7 36 0s24 7 36 0 24 7 36 0M108 63c12-7 24 7 36 0s24 7 36 0 24 7 36 0M108 79c12-7 24 7 36 0s24 7 36 0 24 7 36 0" />
    </svg>
  );
}

/** Dibujos a tinta (lienzo de 200 × 200). Cada uno cuenta un momento de una historia por carta. */
const SKETCHES: ReactNode[] = [
  // Un sobre y una pluma.
  <>
    <path d="M42 84h116v72H42zM42 84l58 42 58-42" />
    <path d="M150 40 96 108l-6 16 15-9 54-68zM142 50l9 7" />
    <path className="ca-sketch-fill" d="M90 124l6-16 9 7z" />
  </>,
  // Una flor prensada y un boleto.
  <>
    <path d="M70 164c2-34 10-58 30-78" />
    <path d="M100 86c-16-6-22-22-12-32 12 0 18 14 12 32zM100 86c6-16 22-22 32-12 0 12-14 18-32 12zM100 86c16 6 18 20 8 30-10-4-14-16-8-30z" />
    <path d="M78 132c-12-2-20 2-24 10 10 4 18 0 24-10z" />
    <path d="M118 128h54v34h-54zM132 128v34" strokeDasharray="0" />
    <path className="ca-sketch-fill" d="M100 86m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0" />
  </>,
  // Una casa con su buzón.
  <>
    <path d="M52 160V98l44-36 44 36v62zM84 160v-34h24v34M40 106l56-46 56 46" />
    <path d="M160 160v-48M146 112h30v-12a8 8 0 0 0-8-8h-14a8 8 0 0 0-8 8zM176 96h8v-10" />
    <path d="M28 160h152" />
    <path className="ca-sketch-fill" d="M116 84h12v12h-12z" />
  </>,
  // Un sobre lacrado y un anillo.
  <>
    <path d="M40 96h120v68H40zM40 96l60 40 60-40" />
    <path d="M100 44a15 15 0 1 0 .1 0zM93 36l7-8 7 8-7 8z" />
    <path className="ca-sketch-fill" d="M100 136m-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0" />
  </>,
  // Una campana bajo un arco.
  <>
    <path d="M52 168V92a48 48 0 0 1 96 0v76M36 168h128" />
    <path d="M100 70v14M78 130c6-8 6-20 8-30 2-12 26-12 28 0 2 10 2 22 8 30zM94 130a6 6 0 0 0 12 0" />
    <path className="ca-sketch-fill" d="M100 84m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0" />
  </>,
  // Dos copas que brindan.
  <>
    <path d="M58 56l26 8-6 34a16 16 0 0 1-30-8zM64 104l-10 44M38 144l32 8" />
    <path d="M142 56l-26 8 6 34a16 16 0 0 0 30-8zM136 104l10 44M162 144l-32 8" />
    <path d="M92 40l-4-12M100 38V24M108 40l4-12" />
    <path className="ca-sketch-fill" d="M54 78l26 6-2 12a13 13 0 0 1-25-6z" />
  </>,
];

/**
 * Dibujo de una polaroid. `warmth` (0 a 1) lleva el fondo de frío a cálido: es
 * el arco de color de la historia.
 */
export function Sketch({ index, warmth = 1 }: { index: number; warmth?: number }) {
  return (
    <svg
      className="ca-sketch"
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={{ '--ca-warmth': warmth } as CSSProperties}
    >
      <rect className="ca-sketch-bg" width="200" height="200" />
      <circle className="ca-sketch-sun" cx="150" cy="52" r="74" />
      <g className="ca-sketch-ink">{SKETCHES[index % SKETCHES.length]}</g>
    </svg>
  );
}

/**
 * Arte propio de Promoción: el birrete, las láminas de muestra y el retrato de
 * respaldo. Todo es SVG plano con los colores de la paleta (`theme.css`).
 */

// ── El birrete ──────────────────────────────────────────────────────────────

/** Caja del dibujo del birrete. El lienzo del lanzamiento usa estos mismos trazos. */
export const CAP_BOX = { width: 120, height: 96 } as const;
export const CAP_PATHS = {
  skull: 'M28 44v20c0 9 14 15 32 15s32-6 32-15V44L60 57z',
  board: 'M60 12l56 23-56 23L4 35z',
  button: 'M56 35a4 4 0 1 0 8 0a4 4 0 1 0-8 0z',
  cord: 'M60 35l40 7v22',
  tassel: 'M96 64h8l2 14H94z',
} as const;

/** El birrete quieto. Decorativo: quien lo usa le pone nombre si hace falta. */
export function CapStill({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `pr-cap ${className}` : 'pr-cap'}
      viewBox={`0 0 ${CAP_BOX.width} ${CAP_BOX.height}`}
      aria-hidden="true"
      focusable="false"
    >
      <path className="pr-cap__skull" d={CAP_PATHS.skull} />
      <path className="pr-cap__board" d={CAP_PATHS.board} />
      <path className="pr-cap__cord" d={CAP_PATHS.cord} />
      <path className="pr-cap__tassel" d={CAP_PATHS.tassel} />
      <path className="pr-cap__button" d={CAP_PATHS.button} />
    </svg>
  );
}

// ── Láminas de muestra ──────────────────────────────────────────────────────

export const PLATE_COUNT = 8;

const MOTIFS = [
  // Birrete
  <g key="cap" transform="translate(110 78) scale(1.5)">
    <path className="pr-plate__ink" d={CAP_PATHS.skull} />
    <path className="pr-plate__paper" d={CAP_PATHS.board} />
    <path className="pr-plate__line" d={CAP_PATHS.cord} />
    <path className="pr-plate__accent" d={CAP_PATHS.tassel} />
  </g>,
  // Diploma enrollado con su listón
  <g key="diploma">
    <rect className="pr-plate__paper" x="88" y="118" width="224" height="64" rx="32" />
    <path className="pr-plate__line" d="M120 118v64M280 118v64" />
    <path className="pr-plate__accent" d="M186 110h28v80l-14-12-14 12z" />
  </g>,
  // Estrella
  <path
    key="star"
    className="pr-plate__accent"
    d="M200 62l27 56 61 8-45 43 11 61-54-30-54 30 11-61-45-43 61-8z"
  />,
  // Libros apilados
  <g key="books">
    <rect className="pr-plate__paper" x="96" y="172" width="208" height="40" rx="6" />
    <rect className="pr-plate__accent" x="116" y="128" width="184" height="40" rx="6" />
    <rect className="pr-plate__ink" x="104" y="84" width="170" height="40" rx="6" />
    <path className="pr-plate__line" d="M124 192h120M140 148h110M128 104h90" />
  </g>,
] as const;

interface PlateProps {
  index: number;
  /** Con título, la lámina es una imagen con nombre; sin él, decorativa. */
  title?: string;
  className?: string;
}

/** Lámina ilustrada de la colección: llena un marco de cualquier proporción. */
export function Plate({ index, title, className }: PlateProps) {
  const turn = index % 2 === 0 ? 1 : -1;
  return (
    <svg
      className={className ? `pr-plate ${className}` : 'pr-plate'}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      data-tone={index % 3}
    >
      <rect className="pr-plate__bg" width="400" height="300" />
      <path
        className="pr-plate__band"
        d={turn > 0 ? 'M-20 250L420 40v90L-20 340z' : 'M-20 40l440 210v90L-20 130z'}
      />
      {MOTIFS[index % MOTIFS.length]}
      <g className="pr-plate__dots">
        {Array.from({ length: 7 }, (_, dot) => {
          const x = (53 + dot * 97 + index * 61) % 380;
          const y = (31 + dot * 71 + index * 43) % 280;
          return dot % 2 === 0 ? (
            <circle key={dot} cx={x + 10} cy={y + 10} r={4 + (dot % 3)} />
          ) : (
            <rect
              key={dot}
              x={x}
              y={y}
              width="14"
              height="6"
              transform={`rotate(${(dot * 47 + index * 20) % 180} ${x + 7} ${y + 3})`}
            />
          );
        })}
      </g>
    </svg>
  );
}

/** Retrato de respaldo: una silueta con birrete, nunca una persona. */
export function PortraitArt() {
  return (
    <svg
      className="pr-plate pr-plate--portrait"
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="pr-plate__bg" width="400" height="500" />
      <path className="pr-plate__band" d="M-20 420L420 150v120L-20 540z" />
      <path className="pr-plate__ink" d="M70 500c0-96 58-150 130-150s130 54 130 150z" />
      <circle className="pr-plate__paper" cx="200" cy="250" r="62" />
      <g transform="translate(92 138) scale(1.8)">
        <path className="pr-plate__ink" d={CAP_PATHS.board} />
        <path className="pr-plate__line" d={CAP_PATHS.cord} />
        <path className="pr-plate__accent" d={CAP_PATHS.tassel} />
      </g>
    </svg>
  );
}

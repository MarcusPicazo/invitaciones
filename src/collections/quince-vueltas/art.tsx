import type { VenueKind } from '../_contract/schema';

/**
 * Ilustraciones de línea de la página del evento. Son decorativas
 * (`aria-hidden`) y toman sus colores de las variables de la colección.
 */

const INK = 'var(--qv-ink)';

/** Ornamento de la tarjeta de cada sede, según su tipo. */
export function VenueOrnament({ kind }: { kind: VenueKind }) {
  return (
    <svg
      className="qv-orn"
      viewBox="0 0 74 74"
      fill="none"
      stroke={INK}
      strokeWidth="1.5"
      aria-hidden="true"
    >
      {kind === 'religious' ? (
        <path d="M37 6v20M29 13h16M14 68V40c0-13 10-22 23-22s23 9 23 22v28M6 68h62M29 68V52a8 8 0 0 1 16 0v16" />
      ) : kind === 'civil' ? (
        <path d="M8 28 37 8l29 20zM14 28v34M28 28v34M46 28v34M60 28v34M6 62h62M10 68h54" />
      ) : kind === 'reception' ? (
        <>
          <circle cx="37" cy="37" r="30" />
          <ellipse cx="37" cy="37" rx="30" ry="11" transform="rotate(-25 37 37)" />
          <ellipse cx="37" cy="37" rx="30" ry="11" transform="rotate(35 37 37)" />
          <circle cx="37" cy="37" r="4" fill={INK} />
        </>
      ) : (
        <>
          <circle cx="37" cy="37" r="30" />
          <path d="M37 11l6 20 20 6-20 6-6 20-6-20-20-6 20-6z" />
        </>
      )}
    </svg>
  );
}

/** Figuras del código de vestimenta: vestido con vuelo y traje oscuro. */
export function DressFigure({ kind }: { kind: 'dress' | 'suit' }) {
  if (kind === 'dress') {
    return (
      <svg
        viewBox="0 0 230 300"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="115" cy="34" r="16" />
        <path d="M103 60h24l8 52H95z" />
        <path d="M103 60l-14 36M127 60l14 36" />
        <path d="M95 112C70 150 40 220 26 280h178c-14-60-44-130-69-168z" fill="var(--qv-berm)" />
        <path
          d="M60 280c8-52 26-110 44-158M170 280c-8-52-26-110-44-158M115 122v158"
          opacity=".55"
        />
        <ellipse cx="115" cy="280" rx="89" ry="9" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 230 300"
      fill="none"
      stroke={INK}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="115" cy="34" r="16" />
      <path d="M82 62h66l14 108h-24v-60M82 62L68 170h24v-60" fill="var(--qv-vino)" />
      <path d="M92 62h46v112H92z" fill="var(--qv-vino)" />
      <path d="M100 62l15 40 15-40" stroke="var(--qv-crema)" />
      <path d="M115 102v70" stroke="var(--qv-crema)" />
      <path d="M108 64h14l-3 9h-8z" fill="var(--qv-rosa)" stroke="var(--qv-rosa)" />
      <path d="M92 174l-6 106h24l5-80 5 80h24l-6-106z" fill={INK} />
    </svg>
  );
}

/** Sobre de los regalos: al tocarlo se abre la solapa y asoma la tarjeta. */
export function Envelope({ thanks, caption }: { thanks: string; caption: string }) {
  return (
    <svg viewBox="0 0 300 210" aria-hidden="true">
      <rect x="4" y="40" width="292" height="166" rx="10" fill={INK} />
      <path
        className="qv-env-flap"
        d="M4 46l146 84 146-84a10 10 0 0 0-10-6H14a10 10 0 0 0-10 6z"
        fill="var(--qv-rosa)"
      />
      <g className="qv-env-card">
        <rect x="34" y="52" width="232" height="130" rx="6" fill="var(--qv-crema)" />
        <text x="150" y="104" textAnchor="middle" className="qv-env-t">
          {thanks}
        </text>
        <text x="150" y="130" textAnchor="middle" className="qv-env-c">
          {caption}
        </text>
      </g>
      <path
        d="M4 96l146 78 146-78v100a10 10 0 0 1-10 10H14a10 10 0 0 1-10-10z"
        fill="var(--qv-vino)"
      />
    </svg>
  );
}

/** Sobre pequeño de la lluvia. `tone` alterna cuatro combinaciones de color. */
const RAIN_TONES = [
  ['--qv-crema', '--qv-rosa'],
  ['--qv-rosa', '--qv-crema'],
  ['--qv-ink', '--qv-dur'],
  ['--qv-dur', '--qv-ink'],
] as const;

export function RainEnvelope({ tone }: { tone: number }) {
  const [paper, line] = RAIN_TONES[tone % RAIN_TONES.length] ?? RAIN_TONES[0];
  return (
    <svg viewBox="0 0 64 46">
      <rect x="1" y="1" width="62" height="44" rx="4" fill={`var(${paper})`} />
      <path d="M1 5l31 22L63 5" fill="none" stroke={`var(${line})`} strokeWidth="2" />
    </svg>
  );
}

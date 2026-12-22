import type { Venue } from '../_contract/schema';

/**
 * Ilustraciones de Contraluz. Son SVG pintados con las variables de la paleta
 * (clases `ctz-f-*` para rellenos y `ctz-s-*` para trazos), sin imágenes.
 */

// ── Portada del evento: estrellas y cerros ──────────────────────────────────

/** [cx, cy, radio ×10, opacidad ×100] sobre un lienzo de 1000 × 600. */
const STARS: ReadonlyArray<readonly [number, number, number, number]> = [
  [260, 322, 13, 78],
  [1, 327, 6, 37],
  [397, 268, 11, 35],
  [339, 291, 9, 43],
  [458, 306, 12, 49],
  [557, 305, 11, 84],
  [971, 208, 9, 97],
  [210, 182, 15, 57],
  [298, 97, 15, 58],
  [903, 77, 17, 64],
  [605, 281, 16, 49],
  [593, 307, 12, 41],
  [21, 259, 19, 68],
  [297, 289, 17, 65],
  [700, 102, 16, 73],
  [768, 60, 16, 36],
  [275, 252, 11, 53],
  [849, 27, 16, 33],
  [566, 223, 15, 31],
  [998, 333, 8, 70],
  [794, 376, 8, 35],
  [410, 277, 12, 91],
  [396, 178, 7, 33],
  [854, 145, 15, 94],
  [744, 319, 18, 53],
  [37, 336, 14, 88],
  [199, 397, 11, 32],
  [537, 127, 12, 53],
  [158, 192, 15, 41],
  [574, 200, 17, 77],
  [610, 88, 7, 99],
  [438, 216, 15, 91],
  [679, 107, 16, 53],
  [937, 300, 18, 96],
  [506, 86, 11, 93],
  [678, 61, 14, 92],
  [294, 18, 15, 38],
  [979, 186, 11, 87],
  [999, 332, 19, 55],
  [131, 106, 8, 35],
  [669, 202, 8, 82],
  [402, 169, 12, 37],
  [798, 233, 9, 52],
  [26, 30, 7, 69],
  [856, 226, 17, 61],
  [339, 350, 13, 91],
  [207, 182, 14, 37],
  [559, 21, 15, 81],
  [514, 95, 11, 66],
  [396, 292, 13, 93],
  [831, 255, 13, 66],
  [886, 105, 9, 56],
  [972, 171, 13, 83],
  [863, 287, 19, 31],
];

export function Stars() {
  return (
    <svg
      className="ctz-stars ctz-f-mist"
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {STARS.map(([cx, cy, r, opacity], index) => (
        <circle key={index} cx={cx} cy={cy} r={r / 10} opacity={opacity / 100} />
      ))}
    </svg>
  );
}

const RIDGES = [
  [
    'ctz-f-pine2',
    'M0 150C120 110 200 50 320 80C420 105 480 20 600 40C720 60 800 0 920 30C1040 60 1120 20 1240 60C1320 85 1390 70 1440 90V300H0Z',
  ],
  [
    'ctz-f-pine',
    'M0 190C100 160 220 120 340 150C460 180 540 100 680 130C800 155 900 90 1020 125C1140 160 1260 110 1440 150V300H0Z',
  ],
  [
    'ctz-f-ink',
    'M0 240C160 210 300 200 460 225C620 250 760 190 920 215C1080 240 1240 200 1440 230V300H0Z',
  ],
] as const;

/** Tres filas de cerros. El `div` se mueve con el scroll; el `svg`, al entrar. */
export function Ridges() {
  return RIDGES.map(([fill, path], index) => (
    <div key={index} className={`ctz-ridge ctz-r${index + 1}`} aria-hidden="true">
      <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className={fill}>
        <path d={path} />
      </svg>
    </div>
  ));
}

// ── Historia: el sol sube un poco más en cada momento ───────────────────────

/** Recorrido del sol (x, y) desde el horizonte hasta lo alto. */
const SUN_PATH: ReadonlyArray<readonly [number, number]> = [
  [90, 152],
  [130, 130],
  [160, 106],
  [200, 86],
  [160, 70],
];

/**
 * @param step Posición del momento en la historia (desde 0).
 * @param total Cuántos momentos hay.
 */
export function StoryArt({ step, total }: { step: number; total: number }) {
  const position = total > 1 ? (step / (total - 1)) * (SUN_PATH.length - 1) : 0;
  const low = Math.floor(position);
  const high = Math.min(SUN_PATH.length - 1, low + 1);
  const mix = position - low;
  const from = SUN_PATH[low] ?? [90, 152];
  const to = SUN_PATH[high] ?? from;
  const x = from[0] + (to[0] - from[0]) * mix;
  const y = from[1] + (to[1] - from[1]) * mix;
  const bars = Math.round(position) + 1;

  return (
    <svg viewBox="0 0 320 200" aria-hidden="true">
      <circle className="ctz-ph-sun ctz-f-sol" cx={x} cy={y} r="46" />
      {/* El "agua" tapa la parte del sol que queda bajo el horizonte. */}
      <rect className="ctz-f-pine" x="-4" y="130" width="328" height="78" />
      <rect className="ctz-f-mist" y="130" width="320" height="1" opacity=".5" />
      {Array.from({ length: bars }, (_, bar) => (
        <rect
          key={bar}
          className="ctz-f-sol"
          x={x - 42 + 7.5 * bar}
          y={142 + 11 * bar}
          width={84 - 15 * bar}
          height="3"
          opacity={0.9 - 0.14 * bar}
        />
      ))}
    </svg>
  );
}

// ── Lugares ─────────────────────────────────────────────────────────────────

/** Silueta a contraluz según el tipo de sede. */
export function VenueArt({ kind, label }: { kind: Venue['kind']; label: string }) {
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" role="img" aria-label={label}>
      <rect className="ctz-f-sol" width="400" height="260" />
      {kind === 'religious' ? (
        <>
          <circle className="ctz-v-sun ctz-f-rosa" cx="250" cy="150" r="72" />
          <path
            className="ctz-f-pine"
            d="M0 214C60 196 120 204 180 198C260 190 330 206 400 196V260H0Z"
          />
          <g className="ctz-f-ink">
            <path d="M150 216V150L190 118L230 150V216Z" />
            <path d="M226 216V96h30v120ZM226 96l15-26 15 26Z" />
            <rect x="239.5" y="50" width="3" height="22" />
            <rect x="234" y="56" width="14" height="3" />
            <path d="M62 216l16-62 16 62ZM96 216l12-42 12 42ZM292 216l14-52 14 52ZM326 216l18-70 18 70Z" />
          </g>
          <g className="ctz-f-sol">
            <path d="M235 128v-12a6 6 0 0 1 12 0v12Z" />
            <path d="M181 216v-26a9 9 0 0 1 18 0v26Z" />
          </g>
        </>
      ) : kind === 'reception' ? (
        <>
          <circle className="ctz-v-sun ctz-f-rosa" cx="140" cy="140" r="80" />
          <path
            className="ctz-f-pine"
            d="M0 210C80 200 150 206 220 202C290 198 350 206 400 200V260H0Z"
          />
          <g className="ctz-f-ink">
            <path d="M60 216V140H340V216Z" />
            <path d="M50 142L70 122H330L350 142Z" />
            <path d="M296 124V84h30v40ZM292 84l19-22 19 22Z" />
            <circle cx="26" cy="172" r="26" />
            <rect x="23" y="190" width="6" height="28" />
            <circle cx="376" cy="166" r="30" />
            <rect x="373" y="190" width="6" height="28" />
          </g>
          <path
            className="ctz-f-sol"
            d="M78 216v-36a17 17 0 0 1 34 0v36ZM130 216v-36a17 17 0 0 1 34 0v36ZM182 216v-36a17 17 0 0 1 34 0v36ZM234 216v-36a17 17 0 0 1 34 0v36ZM286 216v-36a17 17 0 0 1 34 0v36Z"
          />
        </>
      ) : kind === 'civil' ? (
        <>
          <circle className="ctz-v-sun ctz-f-rosa" cx="200" cy="136" r="76" />
          <path
            className="ctz-f-pine"
            d="M0 212C70 200 140 208 210 202C280 196 340 208 400 198V260H0Z"
          />
          <g className="ctz-f-ink">
            <path d="M144 218V132a56 56 0 0 1 112 0v86h-12v-86a44 44 0 0 0-88 0v86Z" />
            <circle cx="52" cy="166" r="30" />
            <rect x="49" y="188" width="6" height="30" />
            <circle cx="348" cy="172" r="26" />
            <rect x="345" y="190" width="6" height="28" />
            <path d="M92 218l12-46 12 46ZM288 218l10-38 10 38Z" />
          </g>
        </>
      ) : (
        <>
          <circle className="ctz-v-sun ctz-f-rosa" cx="200" cy="140" r="74" />
          <path
            className="ctz-f-pine"
            d="M0 196C70 150 130 182 200 174C270 166 330 140 400 180V260H0Z"
          />
          <rect className="ctz-f-ink" y="206" width="400" height="54" />
          <g className="ctz-f-sol">
            <rect x="152" y="217" width="96" height="4" opacity=".9" />
            <rect x="168" y="230" width="64" height="4" opacity=".7" />
            <rect x="184" y="243" width="32" height="4" opacity=".5" />
          </g>
        </>
      )}
    </svg>
  );
}

// ── Vestimenta ──────────────────────────────────────────────────────────────

/** Figura frente al sol: con vestido largo o con traje. */
export function DressArt({ kind, label }: { kind: 'dress' | 'suit'; label: string }) {
  return (
    <svg viewBox="0 0 200 320" role="img" aria-label={label}>
      <circle className="ctz-d-sun ctz-f-sol" cx="100" cy="128" r="84" />
      {kind === 'dress' ? (
        <>
          <g className="ctz-f-ink">
            <circle cx="100" cy="60" r="16" />
            <rect x="95" y="72" width="10" height="14" />
            <path d="M80 90Q100 80 120 90L114 142L156 302Q100 316 44 302L86 142Z" />
          </g>
          <path
            className="ctz-s-ink"
            d="M82 92L62 150M118 92L138 150"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path className="ctz-s-mist" d="M86 142H114" strokeWidth="2" />
        </>
      ) : (
        <>
          <g className="ctz-f-ink">
            <circle cx="100" cy="56" r="16" />
            <rect x="95" y="68" width="10" height="14" />
            <path d="M66 94Q100 76 134 94L138 196H62Z" />
            <path d="M66 194H98L95 306H73ZM102 194H134L127 306H105Z" />
          </g>
          <path
            className="ctz-s-mist"
            d="M100 88L88 136M100 88L112 136M100 136V196"
            strokeWidth="2"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}

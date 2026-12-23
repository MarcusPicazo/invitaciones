import type { CSSProperties, ReactNode } from 'react';

/**
 * Arte propio de Pétalos: todo es SVG en línea, sin fotos. Los colores salen de
 * las variables de la colección (clases `pt-a-*` de `theme.css`), así que cada
 * ilustración se re-tiñe con la paleta del evento.
 */

const round = (value: number) => Math.round(value * 10) / 10;

/** Un pétalo que nace en el origen y apunta hacia arriba. `notch` le hunde la punta. */
function petalPath(length: number, width: number, notch = 0): string {
  const l = length;
  const w = width;
  const tip = notch
    ? `C${round(-w * 0.5)} ${round(-l * 1.02)} ${round(-w * 0.12)} ${round(-l * 1.02)} 0 ${round(-l * (1 - notch))}` +
      `C${round(w * 0.12)} ${round(-l * 1.02)} ${round(w * 0.5)} ${round(-l * 1.02)} ${round(w)} ${round(-l * 0.74)}`
    : `C${round(-w * 0.9)} ${round(-l * 0.98)} ${round(w * 0.9)} ${round(-l * 0.98)} ${round(w)} ${round(-l * 0.74)}`;
  return (
    `M0 0C${round(-w * 0.55)} ${round(-l * 0.18)} ${round(-w * 1.05)} ${round(-l * 0.5)} ${round(-w)} ${round(-l * 0.74)}` +
    `${tip}C${round(w * 1.05)} ${round(-l * 0.5)} ${round(w * 0.55)} ${round(-l * 0.18)} 0 0z`
  );
}

interface Ring {
  petals: number;
  length: number;
  width: number;
  notch: number;
  /** Giro de todo el anillo, para que los pétalos no se encimen con los de afuera. */
  offset: number;
}

/** Anillos de la flor, de afuera hacia adentro. */
const RINGS: readonly Ring[] = [
  { petals: 9, length: 94, width: 30, notch: 0.05, offset: 0 },
  { petals: 8, length: 74, width: 27, notch: 0.06, offset: 22 },
  { petals: 6, length: 54, width: 24, notch: 0.08, offset: 8 },
  { petals: 5, length: 34, width: 17, notch: 0.1, offset: 30 },
];

const RING_PATHS = RINGS.map((ring) => ({
  outer: petalPath(ring.length, ring.width, ring.notch),
  inner: petalPath(ring.length * 0.62, ring.width * 0.5),
}));

/** Granos de polen del centro: `[x, y]`. */
const POLLEN = [
  [0, -7],
  [6.6, -2.2],
  [4.1, 5.7],
  [-4.1, 5.7],
  [-6.6, -2.2],
  [0, 0],
] as const;

/**
 * La flor de la colección. Cuánto se abre lo decide la variable CSS
 * `--pt-bloom` (0 = botón, 1 = abierta) de cualquier antepasado: cada anillo
 * se despliega en su turno, de afuera hacia adentro (`theme.css`).
 *
 * `small` pinta solo los dos anillos de adentro (los ramitos de los títulos).
 * `heart` es lo que va en el corazón de la flor (la foto del anfitrión).
 */
export function Bloom({
  className,
  small = false,
  heart,
}: {
  className?: string;
  small?: boolean;
  heart?: ReactNode;
}) {
  const from = small ? 2 : 0;
  return (
    <div
      className={className ? `pt-bloom ${className}` : 'pt-bloom'}
      data-small={small ? '' : undefined}
      aria-hidden={heart ? undefined : 'true'}
    >
      <svg
        viewBox={small ? '-58 -58 116 116' : '-100 -100 200 200'}
        aria-hidden="true"
        focusable="false"
      >
        {RINGS.slice(from).map((ring, index) => {
          const paths = RING_PATHS[from + index];
          return (
            <g key={index} className="pt-ring" data-ring={from + index}>
              {Array.from({ length: ring.petals }, (_, petal) => (
                <g
                  key={petal}
                  className="pt-petal"
                  style={
                    {
                      '--a': `${round((360 / ring.petals) * petal + ring.offset)}deg`,
                    } as CSSProperties
                  }
                >
                  <path className="pt-petal-out" d={paths?.outer} />
                  <path className="pt-petal-in" d={paths?.inner} />
                </g>
              ))}
            </g>
          );
        })}
        {heart ? null : (
          <g className="pt-pollen">
            <circle r="13" />
            {POLLEN.map(([x, y], index) => (
              <circle key={index} cx={x} cy={y} r="1.7" />
            ))}
          </g>
        )}
      </svg>
      {heart ? <div className="pt-bloom-heart">{heart}</div> : null}
    </div>
  );
}

const LEAF = 'M0 0C10-6 26-6 36 0 26 6 10 6 0 0z';

/** Ramito de los títulos: una flor pequeña entre dos hojas. Se abre al asomarse. */
export function Sprig({ className }: { className?: string }) {
  return (
    <span className={className ? `pt-sprig ${className}` : 'pt-sprig'} aria-hidden="true">
      <svg viewBox="0 0 80 14" className="pt-sprig-leaf" focusable="false">
        <path className="pt-a-line" d="M4 7h74" />
        <path className="pt-a-leaf" transform="translate(30 7) rotate(-150)" d={LEAF} />
        <path className="pt-a-leaf" transform="translate(52 7) rotate(-28) scale(.8)" d={LEAF} />
      </svg>
      <Bloom small />
      <svg viewBox="0 0 80 14" className="pt-sprig-leaf" data-flip="" focusable="false">
        <path className="pt-a-line" d="M4 7h74" />
        <path className="pt-a-leaf" transform="translate(30 7) rotate(-150)" d={LEAF} />
        <path className="pt-a-leaf" transform="translate(52 7) rotate(-28) scale(.8)" d={LEAF} />
      </svg>
    </span>
  );
}

/** Monograma: las iniciales dentro de una corona de hojas. */
export function Monogram({ initials, className }: { initials: string[]; className?: string }) {
  if (initials.length === 0) return null;
  return (
    <div className={className ? `pt-mono ${className}` : 'pt-mono'} aria-hidden="true">
      <svg viewBox="-50 -50 100 100" focusable="false">
        <circle className="pt-a-line" r="43" />
        {Array.from({ length: 14 }, (_, index) => (
          <path
            key={index}
            className="pt-a-leaf"
            transform={`rotate(${index * (360 / 14) + (index % 2 ? 8 : 0)}) translate(0 -43) rotate(${index % 2 ? 62 : 118}) scale(.3)`}
            d={LEAF}
          />
        ))}
      </svg>
      <span className="pt-mono-text">
        {initials.map((initial, index) => (
          <span key={index} data-second={index > 0 ? '' : undefined}>
            {initial}
          </span>
        ))}
      </span>
    </div>
  );
}

const BLOSSOM = 'M0 0C-10-8-9-22 0-27 9-22 10-8 0 0z';

/** Flor sencilla de cinco pétalos para las viñetas. */
function Blossom({
  x,
  y,
  size = 1,
  turn = 0,
  tone = 'pt-a-p2',
}: {
  x: number;
  y: number;
  size?: number;
  turn?: number;
  tone?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size}) rotate(${turn})`}>
      <g className={tone}>
        {[0, 72, 144, 216, 288].map((angle) => (
          <path key={angle} transform={`rotate(${angle})`} d={BLOSSOM} />
        ))}
      </g>
      <circle className="pt-a-heart" r="6" />
    </g>
  );
}

function Stem({ d }: { d: string }) {
  return <path className="pt-a-stem" d={d} />;
}

function Leaf({ x, y, turn, size = 1 }: { x: number; y: number; turn: number; size?: number }) {
  return (
    <path
      className="pt-a-leaf"
      transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}
      d={LEAF}
    />
  );
}

/** Pétalos sueltos, para que cada viñeta tenga aire. */
function Loose({ at }: { at: readonly (readonly [number, number, number])[] }) {
  return (
    <g className="pt-a-p1">
      {at.map(([x, y, turn], index) => (
        <path
          key={index}
          transform={`translate(${x} ${y}) rotate(${turn}) scale(.55)`}
          d={BLOSSOM}
        />
      ))}
    </g>
  );
}

const VIGNETTES: readonly ReactNode[] = [
  // Un ramo: tres flores y sus tallos reunidos.
  <>
    <circle className="pt-a-glow" cx="100" cy="104" r="78" />
    <Stem d="M100 236C98 190 84 150 66 112M100 236C100 186 102 140 104 92M100 236C104 192 122 156 142 124" />
    <Leaf x={92} y={180} turn={-158} size={1.1} />
    <Leaf x={106} y={196} turn={-24} size={1.1} />
    <Blossom x={64} y={108} size={1.5} turn={12} tone="pt-a-p1" />
    <Blossom x={144} y={120} size={1.35} turn={40} tone="pt-a-p3" />
    <Blossom x={104} y={84} size={1.9} />
    <Loose
      at={[
        [34, 196, 30],
        [168, 206, -50],
      ]}
    />
  </>,
  // Una maceta en el balcón.
  <>
    <circle className="pt-a-glow" cx="118" cy="92" r="70" />
    <path className="pt-a-line" d="M0 196h200" />
    <Stem d="M100 172C98 140 88 118 72 96M100 172C102 136 110 110 128 82M100 172V120" />
    <Leaf x={98} y={150} turn={-150} />
    <Leaf x={102} y={140} turn={-30} />
    <Blossom x={70} y={92} size={1.3} tone="pt-a-p3" />
    <Blossom x={130} y={78} size={1.5} turn={20} />
    <Blossom x={100} y={112} size={1.1} turn={50} tone="pt-a-p1" />
    <path className="pt-a-pot" d="M70 168h60l-8 58H78z" />
    <path className="pt-a-heart" d="M66 160h68v12H66z" />
  </>,
  // Una rama en flor de la que caen pétalos.
  <>
    <circle className="pt-a-glow" cx="70" cy="150" r="84" />
    <Stem d="M-6 44C50 40 98 58 132 92s56 44 80 44M96 62C104 40 122 28 146 22M132 92c-4 26-18 44-40 56" />
    <Blossom x={52} y={46} size={1.25} turn={10} />
    <Blossom x={146} y={24} size={1.1} tone="pt-a-p3" />
    <Blossom x={128} y={90} size={1.55} turn={30} tone="pt-a-p1" />
    <Blossom x={92} y={148} size={1.2} turn={55} />
    <Blossom x={184} y={130} size={1} tone="pt-a-p3" />
    <Loose
      at={[
        [40, 132, 40],
        [150, 176, -30],
        [78, 206, 80],
        [118, 226, 10],
        [26, 220, -60],
      ]}
    />
  </>,
  // Dos flores que se inclinan una hacia la otra.
  <>
    <circle className="pt-a-glow" cx="100" cy="120" r="82" />
    <Stem d="M70 250C66 200 70 160 90 118M132 250C136 204 130 164 112 122" />
    <Leaf x={70} y={198} turn={-160} size={1.2} />
    <Leaf x={132} y={206} turn={-20} size={1.2} />
    <Blossom x={86} y={108} size={1.8} turn={-14} tone="pt-a-p1" />
    <Blossom x={120} y={112} size={1.65} turn={24} />
    <Loose
      at={[
        [40, 60, 30],
        [164, 52, -40],
        [100, 34, 0],
      ]}
    />
  </>,
];

/**
 * Viñeta floral de 200 × 250. Arte de la historia cuando el espacio `story`
 * está vacío y, con otro fondo, imágenes de muestra del álbum.
 */
export function Vignette({ index, tone = 0 }: { index: number; tone?: number }) {
  return (
    <svg
      className="pt-art"
      data-tone={tone % 3}
      viewBox="0 0 200 250"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="pt-a-bg" width="200" height="250" />
      {VIGNETTES[index % VIGNETTES.length]}
    </svg>
  );
}

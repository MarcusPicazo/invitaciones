import type { ReactNode } from 'react';

/**
 * Arte propio de Velo: todo es SVG en línea, sin fotos. Los colores salen de
 * las variables de la colección (clases `vl-a-*` de `theme.css`), así que cada
 * ilustración se re-tiñe con la paleta del evento.
 */

function Svg({
  viewBox,
  className,
  slice = true,
  children,
}: {
  viewBox: string;
  className?: string;
  slice?: boolean;
  children: ReactNode;
}) {
  return (
    <svg
      className={className}
      viewBox={viewBox}
      preserveAspectRatio={slice ? 'xMidYMid slice' : 'none'}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Velo al viento: la capa de primer plano de los cuadros y de la portada. */
function Swoosh() {
  return (
    <>
      <path
        className="vl-a-veil"
        d="M-20 150c70-70 170-96 262-62 70 26 122 20 178-22v120c-64 50-128 60-196 34-88-34-170-12-244 58z"
      />
      <path
        className="vl-a-thread"
        d="M-20 150c70-70 170-96 262-62 70 26 122 20 178-22M-20 196c84-66 170-80 250-50 72 26 126 14 190-30"
      />
    </>
  );
}

/** Arte de la portada: se ve cuando el espacio `cover` está vacío. */
export function CoverArt() {
  return (
    <Svg viewBox="0 0 400 500" className="vl-art">
      <rect className="vl-a-soft" width="400" height="500" />
      <path className="vl-a-paper" d="M44 500V214a156 156 0 0 1 312 0v286z" />
      <circle className="vl-a-accent" cx="214" cy="212" r="64" opacity=".8" />
      <path
        className="vl-a-accent2"
        d="M44 372c52-30 96-34 148-14s104 14 164-18v160H44z"
        opacity=".5"
      />
      <path className="vl-a-ink" d="M44 414c70-26 130-22 186-6s86 10 126-8v100H44z" opacity=".16" />
      <path className="vl-a-paper" d="M150 500c2-64 10-112 22-150l14-4 16 4c14 40 24 88 28 150z" />
      <circle className="vl-a-ink" cx="186" cy="328" r="14" opacity=".82" />
      <path className="vl-a-ink" d="M224 500l4-142c0-12 8-20 18-20s18 8 18 20l6 142z" />
      <circle className="vl-a-ink" cx="246" cy="318" r="14" opacity=".82" />
      <g transform="translate(40 170)">
        <Swoosh />
      </g>
      <path className="vl-a-line" d="M44 500V214a156 156 0 0 1 312 0v286" />
    </Svg>
  );
}

export type ArtLayer = 'bg' | 'subject' | 'fg';

const STORY_ART: Record<ArtLayer, ReactNode>[] = [
  // Una mesa compartida: dos círculos que se encuentran sobre una línea.
  {
    bg: (
      <>
        <rect className="vl-a-soft" width="400" height="500" />
        <circle className="vl-a-paper" cx="200" cy="210" r="170" />
        <path className="vl-a-accent2" d="M0 372h400v128H0z" opacity=".32" />
      </>
    ),
    subject: (
      <>
        <circle className="vl-a-accent" cx="162" cy="246" r="74" opacity=".86" />
        <circle className="vl-a-ring" cx="244" cy="246" r="74" />
        <path className="vl-a-line" d="M40 372h320" />
        <path className="vl-a-ink" d="M118 372h164l-10 16H128z" opacity=".8" />
      </>
    ),
    fg: (
      <g transform="translate(0 300)">
        <Swoosh />
      </g>
    ),
  },
  // La casa de la colina: una casa blanca y un almendro.
  {
    bg: (
      <>
        <rect className="vl-a-paper" width="400" height="500" />
        <circle className="vl-a-accent" cx="296" cy="132" r="52" opacity=".7" />
        <path className="vl-a-soft" d="M0 330c90-70 190-86 290-48 40 16 76 20 110 10v208H0z" />
      </>
    ),
    subject: (
      <>
        <path className="vl-a-accent2" d="M0 392c110-64 224-74 400-22v130H0z" opacity=".55" />
        <path className="vl-a-paper" d="M150 372v-74l52-40 52 40v74z" />
        <path className="vl-a-line" d="M150 372v-74l52-40 52 40v74zM190 372v-40h24v40" />
        <path className="vl-a-ink" d="M300 372v-64h6v64z" />
        <circle className="vl-a-accent" cx="303" cy="290" r="34" opacity=".9" />
      </>
    ),
    fg: (
      <g transform="translate(0 20)">
        <Swoosh />
      </g>
    ),
  },
  // La pregunta: un anillo bajo arcos de luz.
  {
    bg: (
      <>
        <rect className="vl-a-soft" width="400" height="500" />
        <path className="vl-a-paper" d="M60 500V230a140 140 0 0 1 280 0v270z" />
        <path
          className="vl-a-line"
          d="M96 500V236a104 104 0 0 1 208 0v264M132 500V242a68 68 0 0 1 136 0v258"
        />
      </>
    ),
    subject: (
      <>
        <circle className="vl-a-ring" cx="200" cy="300" r="62" />
        <path className="vl-a-accent" d="M200 206l22 26-22 26-22-26z" />
        <path className="vl-a-ink" d="M200 214l12 18-12 18-12-18z" opacity=".5" />
      </>
    ),
    fg: (
      <g transform="translate(0 330)">
        <Swoosh />
      </g>
    ),
  },
];

/** Una capa de un cuadro de la historia. `index` elige la composición. */
export function StoryArt({ index, layer }: { index: number; layer: ArtLayer }) {
  const art = STORY_ART[index % STORY_ART.length] ?? STORY_ART[0];
  return (
    <Svg viewBox="0 0 400 500" className="vl-art">
      {art?.[layer]}
    </Svg>
  );
}

/** Un cuadro completo (las tres capas juntas), para el álbum de muestra. */
export function SampleArt({ index }: { index: number }) {
  const art = STORY_ART[index % STORY_ART.length] ?? STORY_ART[0];
  return (
    <Svg viewBox="0 0 400 500" className="vl-art">
      {art?.bg}
      {art?.subject}
      {art?.fg}
    </Svg>
  );
}

/**
 * Un lugar del evento, en tres capas (cielo, edificio y primer plano) para el
 * parallax. `variant` par: la capilla entre cipreses, con el sol alto; impar:
 * la casa del huerto con sus almendros y una guirnalda, con el sol ya bajo.
 * El tercio de abajo queda en calma (una colina clara): ahí va el texto.
 */
const PLACE_ART: Record<ArtLayer, ReactNode>[] = [
  {
    bg: (
      <>
        <rect className="vl-a-soft" width="400" height="500" />
        <circle className="vl-a-paper" cx="226" cy="150" r="128" opacity=".7" />
        <circle className="vl-a-accent" cx="226" cy="150" r="78" opacity=".88" />
        <path
          className="vl-a-accent2"
          d="M0 262c64-36 128-44 196-20s134 24 204-12v270H0z"
          opacity=".34"
        />
      </>
    ),
    subject: (
      <g transform="translate(0 -52)">
        <path className="vl-a-accent2" d="M0 304c120-30 250-28 400-4v260H0z" opacity=".5" />
        <path className="vl-a-ink" d="M118 306c-9-46-2-84 9-106 11 22 18 60 9 106z" opacity=".82" />
        <path className="vl-a-ink" d="M268 306c-8-38-2-70 8-88 10 18 16 50 8 88z" opacity=".82" />
        <path className="vl-a-paper" d="M156 306v-92l44-40 44 40v92z" />
        <path className="vl-a-paper" d="M191 176v-36h18v36z" />
        <circle className="vl-a-accent" cx="200" cy="156" r="5" />
        <path className="vl-a-ink" d="M186 306v-44a14 14 0 0 1 28 0v44z" opacity=".86" />
        <path className="vl-a-line" d="M156 306v-92l44-40 44 40v92M191 176v-36h18v36" />
      </g>
    ),
    fg: (
      <>
        <path className="vl-a-paper" d="M0 290c92-26 184-30 268-12 52 11 96 9 132-3v225H0z" />
        <path className="vl-a-line" d="M0 290c92-26 184-30 268-12 52 11 96 9 132-3" />
        <g transform="translate(-30 150)">
          <Swoosh />
        </g>
      </>
    ),
  },
  {
    bg: (
      <>
        <rect className="vl-a-soft" width="400" height="500" />
        <circle className="vl-a-paper" cx="150" cy="232" r="120" opacity=".7" />
        <circle className="vl-a-accent" cx="150" cy="232" r="70" opacity=".88" />
        <path
          className="vl-a-accent2"
          d="M0 250c70 22 150 26 214 6s126-26 186-6v250H0z"
          opacity=".34"
        />
      </>
    ),
    subject: (
      <g transform="translate(0 -52)">
        <path className="vl-a-accent2" d="M0 306c130-22 260-24 400 0v254H0z" opacity=".5" />
        <path className="vl-a-paper" d="M128 306v-50l36-24h100l36 24v50z" />
        <path className="vl-a-line" d="M128 306v-50l36-24h100l36 24v50" />
        <path
          className="vl-a-accent"
          d="M150 270h18v36h-18zM192 270h18v20h-18zM232 270h18v20h-18z"
        />
        <path className="vl-a-ink" d="M92 306v-58h5v58zM306 306v-66h5v66z" opacity=".85" />
        <circle className="vl-a-accent" cx="94" cy="234" r="32" opacity=".92" />
        <circle className="vl-a-accent" cx="308" cy="222" r="38" opacity=".92" />
        <path className="vl-a-line" d="M94 214c50 34 90 36 120 22s62-22 94-26" />
        <path
          className="vl-a-paper"
          d="M124 232a4 4 0 1 0 .1 0zM160 246a4 4 0 1 0 .1 0zM200 244a4 4 0 1 0 .1 0zM240 230a4 4 0 1 0 .1 0zM276 216a4 4 0 1 0 .1 0z"
        />
      </g>
    ),
    fg: (
      <>
        <path className="vl-a-paper" d="M0 282c70 14 150 16 232-2 66-14 118-12 168 6v214H0z" />
        <path className="vl-a-line" d="M0 282c70 14 150 16 232-2 66-14 118-12 168 6" />
        <g transform="translate(20 140) scale(-1 1) translate(-400 0)">
          <Swoosh />
        </g>
      </>
    ),
  },
];

/** Una capa del arte de un lugar. */
export function PlaceArt({ variant, layer }: { variant: number; layer: ArtLayer }) {
  const art = PLACE_ART[variant % PLACE_ART.length] ?? PLACE_ART[0];
  return (
    <Svg viewBox="0 0 400 500" className="vl-art">
      {art?.[layer]}
    </Svg>
  );
}

/**
 * El velo: una franja de seda con pliegues. Es el elemento que acompaña toda
 * la pieza (`Persistent`); su postura la decide cada capítulo.
 */
export function VeilRibbon() {
  // Dos telas: la gasa ancha de atrás y la seda de enfrente, más angosta y con otra onda.
  const gauze =
    'M0 30C160 0 320 66 480 34S800 0 960 32s160 30 240-2v150c-140 36-300-30-460-2s-300 44-460 6S120 150 0 186z';
  const silk =
    'M0 70c170-34 330 30 500 2s330-40 480-6 150 18 220-4v84c-130 30-270-22-420 0s-320 36-470 6S110 132 0 158z';
  return (
    <svg
      className="vl-ribbon"
      viewBox="0 0 1200 210"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="vl-gauze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="vl-silk-shade" stopOpacity="0" />
          <stop offset=".2" className="vl-silk-light" stopOpacity=".5" />
          <stop offset=".5" className="vl-silk-shade" stopOpacity=".3" />
          <stop offset=".8" className="vl-silk-light" stopOpacity=".5" />
          <stop offset="1" className="vl-silk-shade" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="vl-silk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="vl-silk-shade" stopOpacity=".55" />
          <stop offset=".18" className="vl-silk-light" stopOpacity=".95" />
          <stop offset=".4" className="vl-silk-shade" stopOpacity=".42" />
          <stop offset=".58" className="vl-silk-light" stopOpacity=".9" />
          <stop offset=".8" className="vl-silk-shade" stopOpacity=".5" />
          <stop offset="1" className="vl-silk-light" stopOpacity=".7" />
        </linearGradient>
      </defs>
      <path fill="url(#vl-gauze)" d={gauze} />
      <path fill="url(#vl-silk)" d={silk} />
      <path className="vl-silk-hem" d="M0 70c170-34 330 30 500 2s330-40 480-6 150 18 220-4" />
    </svg>
  );
}

/** Pincelada ancha: marca el inicio de cada capítulo. */
export function Stroke({ className }: { className?: string }) {
  return (
    <Svg
      viewBox="0 0 600 80"
      slice={false}
      className={className ? `vl-stroke ${className}` : 'vl-stroke'}
    >
      <path d="M6 46c40-20 98-28 172-29 92-2 170 7 250-2 70-7 126-11 168 3-7 6-19 8-10 15 10 8 5 15-9 19-60 14-130 8-208 12-84 4-168 15-254 9-44-3-84-7-108-15 9-5 17-7 6-12z" />
      <path
        d="M30 62c120 8 250-6 380-8 60-1 110 2 150-4M60 26c90-12 200-10 300-12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity=".5"
      />
    </Svg>
  );
}

/** Monograma: las iniciales dentro de un aro, con el velo cruzándolo. */
export function Monogram({ initials, className }: { initials: string[]; className?: string }) {
  return (
    <span className={className ? `vl-mono ${className}` : 'vl-mono'} aria-hidden="true">
      <svg viewBox="0 0 120 120" focusable="false">
        <circle className="vl-a-line" cx="60" cy="60" r="56" />
        <path className="vl-a-thread" d="M8 78c30-30 70-36 104-10" />
      </svg>
      <span className="vl-mono-text">
        {initials.map((initial, index) => (
          <span key={index}>{initial}</span>
        ))}
      </span>
    </span>
  );
}

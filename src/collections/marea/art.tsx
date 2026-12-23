import type { TravelKind } from '../_contract/schema';

import { wavePath } from './tide';

/**
 * Arte de Marea: todo SVG en línea, pintado con las variables de la paleta
 * (clases `mr-a-*` en `theme.css`). Es decorativo: lleva `aria-hidden`.
 */

const EDGES = [wavePath(1200, 64, 0), wavePath(1200, 64, 1), wavePath(1200, 64, 2)];

/** Canto de agua quieto: el borde ondulado de una sección o de una capa de mar. */
export function WaveEdge({ seed = 0, className }: { seed?: number; className?: string }) {
  return (
    <svg
      className={className ? `mr-edge ${className}` : 'mr-edge'}
      viewBox="0 0 1200 64"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={EDGES[seed % EDGES.length]} />
    </svg>
  );
}

/** El mar quieto al pie de una portada: tres láminas de agua con su espuma. */
export function Shoreline({ className }: { className?: string }) {
  return (
    <div className={className ? `mr-shoreline ${className}` : 'mr-shoreline'} aria-hidden="true">
      <WaveEdge seed={2} className="mr-a-deep" />
      <WaveEdge seed={1} className="mr-a-sea" />
      <WaveEdge seed={0} className="mr-a-foam" />
    </div>
  );
}

/** Marca de capítulo: una olita. */
export function TideMark() {
  return (
    <svg className="mr-mark" viewBox="0 0 64 14" aria-hidden="true" focusable="false">
      <path d="M1 9c6-8 10-8 16 0s10 8 16 0 10-8 16 0 10 8 14 0" />
    </svg>
  );
}

/** Monograma: las iniciales dentro del sol, sobre la línea del agua. */
export function Monogram({ initials, className }: { initials: string[]; className?: string }) {
  return (
    <span className={className ? `mr-mono ${className}` : 'mr-mono'} aria-hidden="true">
      <svg viewBox="0 0 96 96" focusable="false">
        <circle className="mr-a-ring" cx="48" cy="44" r="36" />
        <path className="mr-a-wave" d="M8 78c8-9 14-9 22 0s14 9 22 0 14-9 22 0 10 6 14 2" />
        <path className="mr-a-wave" d="M22 89c7-7 12-7 18 0s12 7 18 0 12-7 18 0" opacity=".5" />
      </svg>
      <span className="mr-mono-text">
        {initials.map((initial, index) => (
          <span key={index}>{initial}</span>
        ))}
      </span>
    </span>
  );
}

/** Una palmera con el pie en `(x, y)`. `lean` la inclina; `size` la escala. */
function Palm({
  x,
  y,
  size = 1,
  lean = 1,
}: {
  x: number;
  y: number;
  size?: number;
  lean?: 1 | -1;
}) {
  return (
    <g
      className="mr-a-land"
      transform={`translate(${x} ${y}) scale(${size * lean} ${size})`}
      strokeLinecap="round"
    >
      <path d="M0 0c2-46 8-82 22-118" fill="none" strokeWidth="7" />
      <path
        d="M22-118c-28-16-54-10-70 8 26-12 48-10 70-8zm0 0c-12-28-38-40-64-34 26 4 46 14 64 34zm0 0c10-28 34-42 60-38-24 6-44 18-60 38zm0 0c28-14 56-8 72 12-26-14-50-14-72-12zm0 0c22 2 44 16 52 40-16-22-32-32-52-40zm0 0c-22 4-40 20-46 44 14-22 28-34 46-44z"
        stroke="none"
      />
    </g>
  );
}

/**
 * Tierra de la panorámica (lienzo de 2400 × 600): la bahía de lado a lado, con
 * el cabo, el faro, las palapas, el muelle y el arco de la ceremonia.
 */
export function PanoramaLand() {
  return (
    <svg
      className="mr-pano-land"
      viewBox="0 0 2400 600"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <path className="mr-a-far" d="M0 372c90-64 210-96 330-74 96 18 150 60 250 74z" />
      <path className="mr-a-far" d="M1500 372c80-40 170-58 260-40 70 14 120 30 190 40z" />
      <path
        className="mr-a-far"
        d="M2060 372c40-70 120-118 220-124l120-8v132zM2218 250v-62l-6-4v-14h28v14l-6 4v62z"
      />
      <rect className="mr-a-sea" y="370" width="2400" height="230" />
      <path
        className="mr-a-glint"
        d="M0 396h420M560 412h520M1240 392h380M1760 418h460M260 440h600M1100 452h700M1980 446h420"
      />
      <path
        className="mr-a-deep"
        d="M1010 388l64-92v92zm70 0v-70l44 70zM996 394h150l-18 22h-114z"
      />
      <path
        className="mr-a-shore"
        d="M0 470c220-44 420-18 640 12s420 40 660 4 430-56 640-30 320 44 460 20v124H0z"
      />
      <path
        className="mr-a-sandline"
        d="M0 470c220-44 420-18 640 12s420 40 660 4 430-56 640-30 320 44 460 20"
      />
      <g className="mr-a-land">
        <path d="M1560 474h12v-70h280v70h12v-84h-304zM1556 392h312v-8h-312z" stroke="none" />
        <path d="M604 500v-78h10v78zm120 0v-78h10v78zM590 424l74-52 74 52z" stroke="none" />
        <path d="M2040 484v-70h10v70zm104 0v-70h10v70zM2026 416l70-48 70 48z" stroke="none" />
        <path
          d="M1150 520v-118c0-44 30-74 68-74s68 30 68 74v118h-12V404c0-36-24-62-56-62s-56 26-56 62v116z"
          stroke="none"
        />
      </g>
      <path className="mr-a-drape" d="M1162 404c0-36 24-62 56-62s56 26 56 62c-30-22-82-22-112 0z" />
      <Palm x={150} y={500} size={1.25} />
      <Palm x={250} y={492} size={0.9} lean={-1} />
      <Palm x={850} y={508} size={1.1} lean={-1} />
      <Palm x={1420} y={500} size={1.2} />
      <Palm x={1930} y={480} size={0.95} lean={-1} />
      <Palm x={2290} y={506} size={1.3} />
    </svg>
  );
}

/** Luces de la panorámica: se encienden al caer la noche. Mismo lienzo que la tierra. */
export function PanoramaLights() {
  const pier = Array.from({ length: 11 }, (_, index) => 1574 + index * 27);
  return (
    <svg
      className="mr-pano-lights"
      viewBox="0 0 2400 600"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <path className="mr-a-string" d="M1560 396q150 26 304 0M1156 400q62 30 124 0" />
      {pier.map((x, index) => (
        <circle key={x} cx={x} cy={404 + Math.sin((index / 10) * Math.PI) * 8} r="4" />
      ))}
      {[1172, 1195, 1218, 1241, 1264].map((x, index) => (
        <circle key={x} cx={x} cy={408 + Math.sin((index / 4) * Math.PI) * 7} r="4" />
      ))}
      <circle cx="664" cy="448" r="9" />
      <circle cx="2096" cy="440" r="9" />
      <circle cx="2226" cy="178" r="8" />
      <circle cx="1078" cy="380" r="4" />
    </svg>
  );
}

/** Portada de respaldo (4:5): el sol sobre el mar, enmarcado por el arco de la ceremonia. */
export function CoverArt() {
  return (
    <svg
      className="mr-art"
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="mr-a-sky" width="400" height="500" />
      <circle className="mr-a-sun" cx="246" cy="232" r="62" />
      <rect className="mr-a-sea" y="290" width="400" height="210" />
      <path className="mr-a-glint" d="M150 312h190M196 334h140M120 360h110M250 356h100" />
      <path className="mr-a-shore" d="M0 418c70-26 150-20 220 0s120 18 180-6v88H0z" />
      <path
        className="mr-a-land"
        d="M112 470V250c0-52 40-90 88-90s88 38 88 90v220h-14V250c0-42-32-76-74-76s-74 34-74 76v220z"
        stroke="none"
      />
      <path className="mr-a-drape" d="M126 250c0-42 32-76 74-76s74 34 74 76c-42-30-106-30-148 0z" />
      <Palm x={40} y={470} size={1.1} />
      <Palm x={372} y={476} size={0.9} lean={-1} />
    </svg>
  );
}

const SCENES = [
  { sun: [70, 34], horizon: 56, motif: 'palm' },
  { sun: [28, 44], horizon: 62, motif: 'boat' },
  { sun: [50, 30], horizon: 50, motif: 'arch' },
  { sun: [76, 46], horizon: 66, motif: 'shell' },
  { sun: [36, 26], horizon: 58, motif: 'umbrella' },
  { sun: [60, 40], horizon: 54, motif: 'steps' },
] as const;

/**
 * Postal de muestra: una escena de costa por cada `index` (sol, mar, arena y un
 * motivo). Se usa en el álbum y cuando la galería no tiene fotos.
 */
export function SampleArt({ index }: { index: number }) {
  const scene = SCENES[((index % SCENES.length) + SCENES.length) % SCENES.length] ?? SCENES[0];
  const [sunX, sunY] = scene.sun;
  const horizon = scene.horizon;
  return (
    <svg
      className="mr-art"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      data-tint={index % 3}
    >
      <rect className="mr-a-sky" width="100" height="100" />
      <circle className="mr-a-sun" cx={sunX} cy={sunY} r="13" />
      <rect className="mr-a-sea" y={horizon} width="100" height={100 - horizon} />
      <path
        className="mr-a-glint"
        strokeWidth=".7"
        d={`M${sunX - 16} ${horizon + 5}h32M${sunX - 9} ${horizon + 10}h22`}
      />
      <path className="mr-a-shore" d="M0 86c18-7 36-6 54-1s30 5 46-2v17H0z" />
      {scene.motif === 'palm' ? (
        <g transform="scale(.36)">
          <Palm x={58} y={262} size={1.1} />
        </g>
      ) : null}
      {scene.motif === 'boat' ? (
        <path
          className="mr-a-land"
          stroke="none"
          d={`M62 ${horizon + 2}l9-17v17zm10 0v-12l7 12zM59 ${horizon + 3}h24l-3 4H62z`}
        />
      ) : null}
      {scene.motif === 'arch' ? (
        <>
          <path
            className="mr-a-land"
            stroke="none"
            d="M34 92V58c0-10 7-17 16-17s16 7 16 17v34h-3V58c0-8-6-14-13-14s-13 6-13 14v34z"
          />
          <path className="mr-a-drape" d="M37 58c0-8 6-14 13-14s13 6 13 14c-8-6-18-6-26 0z" />
        </>
      ) : null}
      {scene.motif === 'shell' ? (
        <path
          className="mr-a-drape"
          d="M30 92c-7-2-10-8-8-14 2-5 7-8 12-7 6 1 9 6 8 12-1 5-6 10-12 9zm2-3l-2-16m4 16l4-14m-8 14l-7-10"
        />
      ) : null}
      {scene.motif === 'umbrella' ? (
        <path
          className="mr-a-land"
          stroke="none"
          d="M63 92l5-30-1 0-5 30zM50 66c2-10 10-16 19-15s15 8 16 17c-12-5-23-6-35-2z"
        />
      ) : null}
      {scene.motif === 'steps' ? (
        <g className="mr-a-land" stroke="none" opacity=".7">
          <ellipse cx="40" cy="94" rx="1.6" ry="2.6" transform="rotate(-18 40 94)" />
          <ellipse cx="46" cy="90" rx="1.5" ry="2.4" transform="rotate(-10 46 90)" />
          <ellipse cx="50" cy="94" rx="1.6" ry="2.6" transform="rotate(-18 50 94)" />
          <ellipse cx="56" cy="89" rx="1.4" ry="2.3" transform="rotate(-6 56 89)" />
          <ellipse cx="60" cy="93" rx="1.5" ry="2.5" transform="rotate(-14 60 93)" />
        </g>
      ) : null}
    </svg>
  );
}

const ICONS: Record<TravelKind, string> = {
  flight: 'M4 15l5 1 9-9c2-2 4-1 2 2l-9 9 1 5-2 1-3-5-5-3z',
  transfer:
    'M3 16V8c0-1 1-2 2-2h11l5 5v5h-2m-10 0H7m-4 0h0M7 6v5h14M8 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm9 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  weather:
    'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6L7 7m10 10l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  packing: 'M5 8h14v12H5zM9 8V5h6v3M5 13h14M10 13v2h4v-2',
  other: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5l-2 5-5 2 2-5z',
};

/** Icono de línea para cada tipo de dato del viaje. */
export function TravelIcon({ kind }: { kind: TravelKind }) {
  return (
    <svg className="mr-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={ICONS[kind]} />
    </svg>
  );
}

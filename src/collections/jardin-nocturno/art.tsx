import { memo, type CSSProperties } from 'react';

import { branch, leafPath, seeded, thicket, type BranchPaths, type BranchSpec } from './foliage';

/**
 * Ilustraciones de Jardín Nocturno. Todo es SVG propio dibujado con cuentas
 * (`foliage.ts`): el follaje del fondo en cinco capas, las dos ramas que cierran
 * la apertura, los adornos y las láminas de muestra. Los colores salen de las
 * variables de la colección, así cada paleta tiñe el jardín entero.
 */

// ── Follaje del fondo: cinco capas de profundidad ───────────────────────────

/** Cada mata se dibuja saliendo de la esquina superior izquierda de un lienzo de 400 × 400. */
const CLUSTERS: Record<string, readonly BranchSpec[]> = {
  // 1 · Fondo lejano: laureles grandes, apenas una silueta.
  far: [
    { from: [-10, 40], to: [330, 150], bend: -46, leaves: 9, size: 92, girth: 0.3, seed: 11 },
    { from: [30, -10], to: [170, 330], bend: 52, leaves: 9, size: 88, girth: 0.3, seed: 12 },
    { from: [-10, -10], to: [250, 250], bend: 8, leaves: 7, size: 80, girth: 0.3, seed: 13 },
  ],
  // 2 · Helechos.
  fern: [
    {
      from: [-10, 90],
      to: [300, 60],
      bend: -40,
      leaves: 15,
      size: 62,
      girth: 0.17,
      spread: 1.05,
      seed: 21,
    },
    {
      from: [70, -10],
      to: [110, 300],
      bend: 46,
      leaves: 15,
      size: 58,
      girth: 0.17,
      spread: 1.05,
      seed: 22,
    },
  ],
  // 3 · Eucaliptos en línea de oro.
  line: [
    {
      from: [-10, 10],
      to: [280, 190],
      bend: -30,
      leaves: 8,
      size: 54,
      girth: 0.52,
      spread: 0.95,
      seed: 31,
    },
    {
      from: [130, -10],
      to: [60, 250],
      bend: 30,
      leaves: 7,
      size: 46,
      girth: 0.52,
      spread: 0.95,
      seed: 32,
    },
  ],
  // 4 · Olivos.
  olive: [
    {
      from: [-10, 150],
      to: [260, 110],
      bend: 34,
      leaves: 11,
      size: 66,
      girth: 0.2,
      spread: 0.6,
      seed: 41,
    },
    {
      from: [10, -10],
      to: [220, 240],
      bend: -32,
      leaves: 10,
      size: 70,
      girth: 0.2,
      spread: 0.6,
      seed: 42,
    },
  ],
  // 5 · Primer plano: hojas enormes, casi negras, que pasan junto a la cámara.
  near: [
    {
      from: [-20, 60],
      to: [250, 40],
      bend: -30,
      leaves: 5,
      size: 150,
      girth: 0.36,
      spread: 0.7,
      seed: 51,
    },
    {
      from: [40, -20],
      to: [70, 260],
      bend: 40,
      leaves: 5,
      size: 140,
      girth: 0.36,
      spread: 0.7,
      seed: 52,
    },
  ],
};

const BUILT: Record<string, BranchPaths> = Object.fromEntries(
  Object.entries(CLUSTERS).map(([name, specs]) => [name, thicket(specs)]),
);

type Corner = 'tl' | 'tr' | 'bl' | 'br';

interface ClusterPlacement {
  art: keyof typeof CLUSTERS;
  corner: Corner;
  /** Capa (1 lejos … 5 cerca) y profundidad (0–1): cuánto se mueve. */
  layer: 1 | 2 | 3 | 4 | 5;
  depth: number;
}

/** Dónde va cada mata. El orden es el de pintado: de lejos a cerca. */
const PLACEMENTS: readonly ClusterPlacement[] = [
  { art: 'far', corner: 'tl', layer: 1, depth: 0.2 },
  { art: 'far', corner: 'br', layer: 1, depth: 0.2 },
  { art: 'fern', corner: 'tr', layer: 2, depth: 0.42 },
  { art: 'fern', corner: 'bl', layer: 2, depth: 0.42 },
  { art: 'line', corner: 'tl', layer: 3, depth: 0.62 },
  { art: 'line', corner: 'br', layer: 3, depth: 0.62 },
  { art: 'olive', corner: 'tr', layer: 4, depth: 0.82 },
  { art: 'olive', corner: 'bl', layer: 4, depth: 0.82 },
  { art: 'near', corner: 'tl', layer: 5, depth: 1.1 },
  { art: 'near', corner: 'br', layer: 5, depth: 1.1 },
];

/** Hacia dónde se aparta cada mata: hacia su propia esquina. */
const AWAY: Record<Corner, readonly [number, number]> = {
  tl: [-1, -1],
  tr: [1, -1],
  bl: [-1, 1],
  br: [1, 1],
};

/**
 * Los cinco dibujos de follaje, una sola vez por pieza (tallos y hojas aparte).
 * Las matas del fondo y los bordes de cada capítulo los citan con `<use>`, que
 * es quien lleva el color: el HTML no repite los trazos.
 */
function FoliageDefsArt() {
  return (
    <svg className="jn-defs" width="0" height="0" focusable="false" aria-hidden="true">
      <defs>
        {Object.entries(BUILT).flatMap(([name, art]) => [
          <symbol key={`${name}-s`} id={`jn-${name}-s`} viewBox="0 0 400 400" overflow="visible">
            <path d={art.stem} />
          </symbol>,
          <symbol key={`${name}-l`} id={`jn-${name}-l`} viewBox="0 0 400 400" overflow="visible">
            <path d={art.leaves} />
          </symbol>,
        ])}
      </defs>
    </svg>
  );
}

/**
 * Las cinco capas de follaje. Decorativas: el contenedor lleva `aria-hidden`.
 * Cada mata lleva su profundidad (`--jn-d`) y su rumbo (`--jn-sx`, `--jn-sy`):
 * con eso el CSS las aparta siguiendo el avance `--p` de la portada.
 */
function FoliageArt() {
  return (
    <>
      {PLACEMENTS.map((placement) => {
        const [sx, sy] = AWAY[placement.corner];
        return (
          <div
            key={`${placement.art}-${placement.corner}`}
            className="jn-cluster"
            data-corner={placement.corner}
            data-layer={placement.layer}
            style={{ '--jn-d': placement.depth, '--jn-sx': sx, '--jn-sy': sy } as CSSProperties}
          >
            <div
              className="jn-cluster__tilt mk-tilt__layer"
              style={{ '--mk-depth': placement.depth } as CSSProperties}
            >
              <svg viewBox="0 0 400 400" focusable="false">
                <use className="jn-stem" href={`#jn-${placement.art}-s`} />
                <use className="jn-leaves" href={`#jn-${placement.art}-l`} />
              </svg>
            </div>
          </div>
        );
      })}
    </>
  );
}

export interface EdgeProps {
  art: 'far' | 'fern' | 'line' | 'olive' | 'near';
  corner: Corner;
  layer?: 1 | 2 | 3 | 4 | 5;
}

/** Una mata en la esquina de un capítulo: la misma botánica, quieta y en sombra. */
function EdgeArt({ art, corner, layer = 2 }: EdgeProps) {
  return (
    <svg
      className="jn-edge"
      data-corner={corner}
      data-layer={layer}
      viewBox="0 0 400 400"
      focusable="false"
      aria-hidden="true"
    >
      <use className="jn-stem" href={`#jn-${art}-s`} />
      <use className="jn-leaves" href={`#jn-${art}-l`} />
    </svg>
  );
}

/** La luciérnaga guía: un punto de luz con halo y una estela corta. */
function FireflyArt() {
  return (
    <span className="jn-fly">
      <span className="jn-fly__halo" />
      <span className="jn-fly__tail" />
      <span className="jn-fly__core" />
    </span>
  );
}

/** Luna menguante con halo. */
function MoonArt() {
  return (
    <svg className="jn-moon" viewBox="0 0 120 120" focusable="false" aria-hidden="true">
      <circle className="jn-moon__halo" cx="60" cy="60" r="58" />
      <path className="jn-moon__disc" d="M78 22a40 40 0 1 0 0 76a31 31 0 0 1 0-76Z" />
    </svg>
  );
}

// ── Apertura: las dos ramas que cierran el paso ─────────────────────────────

const VEIL_SPECS: readonly BranchSpec[] = [
  { from: [54, 40], to: [206, 96], bend: -20, leaves: 6, size: 64, girth: 0.34, seed: 61 },
  { from: [60, 190], to: [222, 236], bend: 18, leaves: 7, size: 70, girth: 0.34, seed: 62 },
  { from: [40, 340], to: [210, 400], bend: -20, leaves: 6, size: 68, girth: 0.34, seed: 63 },
  { from: [56, 500], to: [224, 548], bend: 18, leaves: 7, size: 70, girth: 0.34, seed: 64 },
  { from: [58, 660], to: [208, 730], bend: -18, leaves: 6, size: 64, girth: 0.34, seed: 65 },
];
const VEIL = thicket(VEIL_SPECS);

const VEIL_MASS = 'M-2 -2H80Q112 130 78 270Q48 400 86 530Q114 670 80 802H-2Z';

function VeilPanel({ side, part }: { side: 'left' | 'right'; part: 'mass' | 'leaves' }) {
  return (
    <div className="jn-veil__panel" data-side={side} data-part={part}>
      <div className="jn-veil__inner">
        <span className="jn-veil__fill" />
        <svg viewBox="0 0 240 800" focusable="false">
          {part === 'mass' ? (
            <path className="jn-veil__mass" d={VEIL_MASS} />
          ) : (
            <>
              <path className="jn-veil__stem" d={VEIL.stem} />
              <path className="jn-veil__leaves" d={VEIL.leaves} />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

/**
 * Las dos ramas de la apertura: cada lado es una masa oscura con el borde
 * ondulado y cinco ramas que asoman hacia el centro (el derecho es el mismo
 * dibujo en espejo). Primero van las dos masas y encima las hojas de ambos, para
 * que cerradas se entrelacen. Se apartan con `--jn-open` (0 → 1).
 */
function VeilArt() {
  return (
    <>
      <VeilPanel side="left" part="mass" />
      <VeilPanel side="right" part="mass" />
      <VeilPanel side="left" part="leaves" />
      <VeilPanel side="right" part="leaves" />
    </>
  );
}

// ── Adornos ────────────────────────────────────────────────────────────────

const SPRIG = thicket([
  {
    from: [100, 22],
    to: [14, 14],
    bend: 8,
    leaves: 6,
    size: 20,
    girth: 0.3,
    spread: 0.7,
    seed: 71,
  },
  {
    from: [100, 22],
    to: [186, 14],
    bend: -8,
    leaves: 6,
    size: 20,
    girth: 0.3,
    spread: 0.7,
    seed: 72,
  },
]);

/** Ramita doble que separa secciones. */
function SprigArt({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `jn-sprig ${className}` : 'jn-sprig'}
      viewBox="0 0 200 40"
      focusable="false"
      aria-hidden="true"
    >
      <path className="jn-sprig__stem" d={SPRIG.stem} />
      <path className="jn-sprig__leaves" d={SPRIG.leaves} />
      <circle className="jn-sprig__light" cx="100" cy="22" r="3" />
    </svg>
  );
}

/** Farol encendido: marca cada lugar del recorrido. */
function LanternArt({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `jn-lantern ${className}` : 'jn-lantern'}
      viewBox="0 0 48 72"
      focusable="false"
      aria-hidden="true"
    >
      <circle className="jn-lantern__halo" cx="24" cy="42" r="24" />
      <path
        className="jn-lantern__frame"
        d="M24 2v10M14 12h20l4 8v34l-4 8H14l-4-8V20zM10 20h28M10 54h28"
      />
      <path className="jn-lantern__flame" d="M24 30c5 6 6 10 6 13a6 6 0 0 1-12 0c0-3 1-7 6-13Z" />
    </svg>
  );
}

/**
 * Guirnalda de focos del claro. Cada foco lleva su turno (`--jn-bulb`) y el
 * total (`--jn-bulbs`): el CSS los enciende uno por uno con el avance `--p`.
 */
function StringLightsArt({ className, bulbs: count = 11 }: { className?: string; bulbs?: number }) {
  const last = count - 1;
  const bulbs = Array.from({ length: count }, (_, index) => {
    const t = index / last;
    const x = 10 + t * 380;
    // Dos catenarias que se encuentran en el centro.
    const sag = t < 0.5 ? Math.sin(t * 2 * Math.PI) : Math.sin((t - 0.5) * 2 * Math.PI);
    return { x: Math.round(x), y: Math.round(10 + Math.abs(sag) * 26) };
  });
  return (
    <svg
      className={className ? `jn-lights ${className}` : 'jn-lights'}
      viewBox="0 0 400 60"
      preserveAspectRatio="xMidYMin meet"
      focusable="false"
      aria-hidden="true"
      style={{ '--jn-bulbs': count } as CSSProperties}
    >
      <path className="jn-lights__wire" d="M10 10Q105 62 200 10Q295 62 390 10" />
      {bulbs.map((bulb, index) => (
        <g key={index} style={{ '--jn-bulb': index } as CSSProperties}>
          <circle className="jn-lights__halo" cx={bulb.x} cy={bulb.y + 6} r="11" />
          <circle className="jn-lights__bulb" cx={bulb.x} cy={bulb.y + 6} r="3.4" />
        </g>
      ))}
    </svg>
  );
}

// ── Cuenta regresiva: el enjambre ───────────────────────────────────────────

/** Sesenta luciérnagas en un anillo irregular: el centro queda libre para la cifra. */
const SWARM = (() => {
  const random = seeded(606);
  return Array.from({ length: 60 }, (_, index) => {
    const angle = (index / 60) * Math.PI * 2 + (random() - 0.5) * 0.5;
    const reach = 0.62 + random() * 0.38;
    return {
      x: Math.round(200 + Math.cos(angle) * 190 * reach),
      y: Math.round(250 + Math.sin(angle) * 240 * reach),
      r: Number((2.4 + random() * 3.4).toFixed(1)),
    };
  });
})();

/**
 * Adorno de la cuenta regresiva: se encienden tantas luciérnagas como segundos
 * le quedan al minuto (la escena apaga las demás con la clase `jn-off`).
 */
function SwarmArt() {
  return (
    <svg className="jn-swarm" viewBox="0 0 400 500" focusable="false" aria-hidden="true">
      {SWARM.map((fly, index) => (
        <g key={index}>
          <circle className="jn-swarm__halo" cx={fly.x} cy={fly.y} r={fly.r * 3.4} />
          <circle className="jn-swarm__fly" cx={fly.x} cy={fly.y} r={fly.r} />
        </g>
      ))}
    </svg>
  );
}

// ── El camino: sendero a sangre con un farol por lugar ──────────────────────

const PATH_PLANTS = thicket([
  { from: [-20, 800], to: [120, 470], bend: 60, leaves: 10, size: 120, girth: 0.3, seed: 201 },
  { from: [420, 800], to: [300, 520], bend: -50, leaves: 9, size: 110, girth: 0.3, seed: 202 },
  {
    from: [-20, 560],
    to: [90, 330],
    bend: -30,
    leaves: 8,
    size: 70,
    girth: 0.2,
    spread: 0.6,
    seed: 203,
  },
  {
    from: [420, 500],
    to: [320, 300],
    bend: 30,
    leaves: 8,
    size: 64,
    girth: 0.2,
    spread: 0.6,
    seed: 204,
  },
]);

/** Dónde cuelga el farol `index` de `count`: zigzag que se aleja hacia el claro. */
export function lanternSpot(index: number, count: number): { x: number; y: number; scale: number } {
  const t = count <= 1 ? 0.5 : index / (count - 1);
  return {
    x: index % 2 === 0 ? 30 : 68,
    y: Math.round(52 - t * 24),
    scale: Number((1 - t * 0.34).toFixed(2)),
  };
}

/**
 * El sendero: el resplandor de la recepción al fondo, el camino que sube en
 * zigzag y las matas de los lados. Los faroles los pone la escena encima.
 */
function TrailArt() {
  return (
    <svg
      className="jn-trail"
      viewBox="0 0 400 800"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      aria-hidden="true"
    >
      <path
        className="jn-trail__way"
        d="M200 800C150 700 90 640 130 560S300 470 270 380S150 300 200 210"
      />
      <path
        className="jn-trail__dots"
        d="M200 800C150 700 90 640 130 560S300 470 270 380S150 300 200 210"
      />
      <path className="jn-trail__stem" d={PATH_PLANTS.stem} />
      <path className="jn-trail__leaves" d={PATH_PLANTS.leaves} />
    </svg>
  );
}

/** Hoja suelta para viñetas y botones. */
export const LEAF_ICON = leafPath(4, 20, -0.7, 24, 7);

/** Rama pequeña para la tarjeta de confirmación. */
export const CONFIRM_BRANCH = branch({
  from: [10, 70],
  to: [150, 14],
  bend: -18,
  leaves: 7,
  size: 30,
  girth: 0.32,
  seed: 81,
});

/*
 * Todo el arte es estático para unas mismas props: con `memo`, cuando la pieza
 * vuelve a pintarse (cambia el nivel de movimiento, corre la cuenta regresiva
 * cada segundo, se confirma la asistencia) React no recorre de nuevo cientos de
 * nodos SVG.
 */
export const FoliageDefs = memo(FoliageDefsArt);
export const Foliage = memo(FoliageArt);
export const Edge = memo(EdgeArt);
export const Firefly = memo(FireflyArt);
export const Moon = memo(MoonArt);
export const Veil = memo(VeilArt);
export const Sprig = memo(SprigArt);
export const Lantern = memo(LanternArt);
export const StringLights = memo(StringLightsArt);
export const Swarm = memo(SwarmArt);
export const PathArt = memo(TrailArt);

import { memo, type CSSProperties, type ReactNode } from 'react';

import { seeded, thicket, type BranchSpec } from './foliage';

/**
 * Láminas botánicas de muestra de Jardín Nocturno (historia, galería y álbum).
 * Van aparte del resto del arte para que la invitación, que no usa ninguna, no
 * las descargue ni las calcule.
 */

type PlateMotif = 'moon' | 'lanterns' | 'arch' | 'stars' | 'table' | 'path';

interface PlateDesign {
  motif: PlateMotif;
  plants: readonly BranchSpec[];
  /** Tono de la lámina: cambia el cielo entre frío y cálido. */
  warmth: number;
}

const PLATES: readonly PlateDesign[] = [
  {
    motif: 'moon',
    warmth: 0.1,
    plants: [
      { from: [30, 520], to: [150, 250], bend: 40, leaves: 9, size: 70, girth: 0.3, seed: 101 },
      { from: [380, 520], to: [290, 300], bend: -34, leaves: 8, size: 64, girth: 0.3, seed: 102 },
    ],
  },
  {
    motif: 'lanterns',
    warmth: 0.7,
    plants: [
      {
        from: [-10, 60],
        to: [230, 110],
        bend: -30,
        leaves: 9,
        size: 60,
        girth: 0.2,
        spread: 0.6,
        seed: 111,
      },
      {
        from: [410, 40],
        to: [200, 150],
        bend: 30,
        leaves: 9,
        size: 60,
        girth: 0.2,
        spread: 0.6,
        seed: 112,
      },
    ],
  },
  {
    motif: 'arch',
    warmth: 0.5,
    plants: [
      {
        from: [70, 500],
        to: [110, 170],
        bend: 30,
        leaves: 11,
        size: 52,
        girth: 0.5,
        spread: 0.95,
        seed: 121,
      },
      {
        from: [330, 500],
        to: [290, 170],
        bend: -30,
        leaves: 11,
        size: 52,
        girth: 0.5,
        spread: 0.95,
        seed: 122,
      },
    ],
  },
  {
    motif: 'stars',
    warmth: 0,
    plants: [
      {
        from: [200, 520],
        to: [180, 230],
        bend: 26,
        leaves: 13,
        size: 66,
        girth: 0.17,
        spread: 1.05,
        seed: 131,
      },
      {
        from: [200, 520],
        to: [300, 300],
        bend: -30,
        leaves: 10,
        size: 58,
        girth: 0.17,
        spread: 1.05,
        seed: 132,
      },
      {
        from: [200, 520],
        to: [90, 320],
        bend: 28,
        leaves: 10,
        size: 58,
        girth: 0.17,
        spread: 1.05,
        seed: 133,
      },
    ],
  },
  {
    motif: 'table',
    warmth: 0.85,
    plants: [
      { from: [-10, 100], to: [200, 60], bend: 30, leaves: 8, size: 64, girth: 0.3, seed: 141 },
      { from: [410, 130], to: [230, 70], bend: -26, leaves: 8, size: 60, girth: 0.3, seed: 142 },
    ],
  },
  {
    motif: 'path',
    warmth: 0.35,
    plants: [
      { from: [-10, 380], to: [150, 200], bend: -36, leaves: 8, size: 84, girth: 0.34, seed: 151 },
      { from: [410, 400], to: [260, 230], bend: 36, leaves: 8, size: 80, girth: 0.34, seed: 152 },
    ],
  },
];

const PLATE_ART = PLATES.map((plate) => thicket(plate.plants));

/** Estrellas de una lámina en un solo trazo: cada una es un punto con la punta redonda. */
function plateStars(seed: number, count: number): ReactNode {
  const random = seeded(seed);
  const d = Array.from(
    { length: count },
    () => `M${Math.round(20 + random() * 360)} ${Math.round(20 + random() * 240)}h.01`,
  ).join('');
  return <path className="jn-plate__star" d={d} />;
}

function PlateMotifArt({ motif, index }: { motif: PlateMotif; index: number }) {
  switch (motif) {
    case 'moon':
      return (
        <>
          {plateStars(900 + index, 18)}
          <circle className="jn-plate__halo" cx="250" cy="150" r="96" />
          <path className="jn-plate__light" d="M276 96a60 60 0 1 0 0 108a46 46 0 0 1 0-108Z" />
        </>
      );
    case 'lanterns':
      return (
        <>
          {[90, 200, 310].map((x, lantern) => (
            <g key={x}>
              <path className="jn-plate__wire" d={`M${x} 0V${190 + lantern * 26}`} />
              <circle className="jn-plate__halo" cx={x} cy={228 + lantern * 26} r="70" />
              <path
                className="jn-plate__light"
                d={`M${x - 16} ${200 + lantern * 26}h32l6 12v36l-6 12h-32l-6-12v-36z`}
              />
            </g>
          ))}
        </>
      );
    case 'arch':
      return (
        <>
          {plateStars(900 + index, 12)}
          <circle className="jn-plate__halo" cx="200" cy="330" r="130" />
          <path className="jn-plate__frame" d="M110 500V250a90 90 0 0 1 180 0v250" />
          <path className="jn-plate__frame" d="M134 500V256a66 66 0 0 1 132 0v244" />
        </>
      );
    case 'stars':
      return (
        <>
          {plateStars(900 + index, 34)}
          <path className="jn-plate__wire" d="M70 90L150 60L230 120L320 70M150 60L170 160" />
        </>
      );
    case 'table':
      return (
        <>
          <path className="jn-plate__wire" d="M0 150Q100 215 200 150Q300 215 400 150" />
          {[50, 110, 200, 290, 350].map((x, bulb) => (
            <g key={x}>
              <circle className="jn-plate__halo" cx={x} cy={bulb % 2 ? 190 : 172} r="34" />
              <circle className="jn-plate__light" cx={x} cy={bulb % 2 ? 190 : 172} r="6" />
            </g>
          ))}
          <circle className="jn-plate__halo" cx="200" cy="420" r="150" />
          <path className="jn-plate__frame" d="M60 400h280M90 400v100M310 400v100" />
          <path
            className="jn-plate__light"
            d="M150 400v-44h8v44zM196 400v-64h8v64zM242 400v-44h8v44z"
          />
        </>
      );
    case 'path':
      return (
        <>
          {plateStars(900 + index, 14)}
          <circle className="jn-plate__halo" cx="200" cy="300" r="110" />
          <path className="jn-plate__frame" d="M150 500Q190 400 196 300M250 500Q212 400 204 300" />
          <circle className="jn-plate__light" cx="200" cy="292" r="9" />
        </>
      );
  }
}

export const PLATE_COUNT = PLATES.length;

/**
 * Lámina botánica de muestra: una escena del jardín en formato 4:5. Se usa
 * donde iría una foto del anfitrión y todavía no hay ninguna.
 */
function PlateArt({ index, title }: { index: number; title?: string }) {
  const slot = ((index % PLATES.length) + PLATES.length) % PLATES.length;
  const plate = PLATES[slot];
  const art = PLATE_ART[slot];
  if (!plate || !art) return null;
  return (
    <svg
      className="jn-plate"
      viewBox="0 0 400 500"
      preserveAspectRatio="xMidYMid slice"
      focusable="false"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      style={{ '--jn-warmth': plate.warmth } as CSSProperties}
    >
      <rect className="jn-plate__sky" width="400" height="500" />
      <rect className="jn-plate__warm" width="400" height="500" />
      <PlateMotifArt motif={plate.motif} index={slot} />
      <path className="jn-plate__stem" d={art.stem} />
      <path className="jn-plate__leaves" d={art.leaves} />
    </svg>
  );
}

export const Plate = memo(PlateArt);

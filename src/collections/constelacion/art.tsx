import type { CSSProperties } from 'react';

import { createRandom } from '../_runtime/motion-kit/particles.logic';

/**
 * Ilustraciones de Constelación. Todas son SVG propios, decorativos
 * (`aria-hidden`) salvo que quien las usa les ponga nombre, y toman sus colores
 * de las variables de la colección.
 */

/** Letras griegas, como en los catálogos de estrellas (α es la más brillante). */
const GREEK = 'αβγδεζηθικλμνξοπρστυφχψω';
export const bayer = (index: number) => GREEK[index % GREEK.length] ?? '';

/** Destello de cuatro puntas. */
export const SPARK =
  'M12 0c.9 7 4.1 10.6 12 12-7.9 1.4-11.1 5-12 12-.9-7-4.1-10.6-12-12 7.9-1.4 11.1-5 12-12z';

export function Spark({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `co-spark ${className}` : 'co-spark'}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d={SPARK} />
    </svg>
  );
}

const TICKS = Array.from({ length: 72 }, (_, index) => index);

/**
 * Carta celeste: círculos de declinación, la eclíptica y la corona de marcas
 * de un atlas de estrellas. Gira despacio detrás de los nombres.
 */
export function Atlas({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `co-atlas ${className}` : 'co-atlas'}
      viewBox="-200 -200 400 400"
      aria-hidden="true"
      focusable="false"
    >
      <g className="co-atlas__turn">
        <circle r="196" />
        <circle r="186" />
        <circle r="128" className="co-atlas__dash" />
        <circle r="66" />
        <ellipse rx="186" ry="72" transform="rotate(-23)" className="co-atlas__dash" />
        <path d="M-196 0H196M0-196V196" className="co-atlas__faint" />
        {TICKS.map((tick) => (
          <path
            key={tick}
            d={tick % 6 === 0 ? 'M0-186v-10' : 'M0-186v-5'}
            transform={`rotate(${tick * 5})`}
          />
        ))}
        <path className="co-atlas__star" d={SPARK} transform="translate(104 -92) scale(.5)" />
        <path className="co-atlas__star" d={SPARK} transform="translate(-142 38) scale(.34)" />
        <path className="co-atlas__star" d={SPARK} transform="translate(-52 -150) scale(.26)" />
      </g>
    </svg>
  );
}

/**
 * Monograma: la pareja como estrella doble, dos destellos unidos por una
 * línea, cada uno con su inicial.
 */
export function Binary({
  initials,
  className,
  style,
}: {
  initials: string[];
  className?: string;
  style?: CSSProperties;
}) {
  const [first, second] = initials;
  return (
    <span
      className={className ? `co-binary ${className}` : 'co-binary'}
      style={style}
      aria-hidden="true"
    >
      {first ? <span className="co-binary__letter">{first}</span> : null}
      <svg viewBox="0 0 120 40" focusable="false">
        <path className="co-binary__line" d="M22 26 98 14" />
        <path d={SPARK} transform="translate(8 12) scale(1.15)" />
        <path d={SPARK} transform="translate(88 4) scale(.85)" />
      </svg>
      {second ? <span className="co-binary__letter">{second}</span> : null}
    </span>
  );
}

const WINDOWS = [0, 1, 2, 3, 4];
const LIGHTS = Array.from({ length: 13 }, (_, index) => index);

/**
 * El horizonte: el lugar de la boda de noche, visto desde arriba al final del
 * descenso. Cerros en tres planos, la casa con sus arcos encendidos, cipreses y
 * una guirnalda de luces.
 */
export function Horizon({ label }: { label?: string }) {
  return (
    <svg
      className="co-horizon"
      viewBox="0 0 1440 520"
      preserveAspectRatio="xMidYMax slice"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id="co-horizon-glow">
          <stop offset="0" className="co-horizon__glow" />
          <stop offset="1" className="co-horizon__glow co-horizon__glow--end" />
        </radialGradient>
      </defs>
      <ellipse fill="url(#co-horizon-glow)" cx="760" cy="372" rx="620" ry="230" />
      <g data-co-depth="0.25">
        <path
          className="co-horizon__far"
          d="M0 330c120-58 210-70 330-34 96 29 150 10 250-36 128-59 232-30 330 12 110 47 190 30 290-18 90-43 170-40 240-6v272H0z"
        />
      </g>
      <g data-co-depth="0.55">
        <path
          className="co-horizon__mid"
          d="M0 392c150-44 300-52 450-28 130 21 230 6 360-22 150-32 300-20 430 14 80 21 140 22 200 10v154H0z"
        />
        {/* La casa: un cuerpo bajo con arcos y una torre con cúpula. */}
        <g className="co-horizon__house">
          <path d="M610 372h250v-46l-125-22-125 22zM872 372h62v-96c0-18-14-30-31-30s-31 12-31 30z" />
          <path d="M898 246v-22" className="co-horizon__line" />
        </g>
        <g className="co-horizon__lit">
          {WINDOWS.map((index) => (
            <path key={index} d={`M${632 + index * 46} 372v-22a11 11 0 0 1 22 0v22z`} />
          ))}
          <path d="M895 330v-20a8 8 0 0 1 16 0v20z" />
          <circle cx="903" cy="282" r="5" />
        </g>
        <g className="co-horizon__tree">
          <path d="M566 380c-14-40-12-92 6-128 16 36 20 88 6 128zM528 384c-10-30-8-66 4-92 12 26 14 62 4 92zM980 380c-12-36-10-80 5-112 14 32 17 76 5 112zM1022 384c-9-26-8-58 3-80 11 22 12 54 3 80z" />
        </g>
        <path className="co-horizon__line" d="M604 318c110 44 220 44 330-6" />
        <g className="co-horizon__bulbs">
          {LIGHTS.map((index) => {
            const t = index / (LIGHTS.length - 1);
            // La guirnalda cuelga entre el ciprés y la torre.
            const x = 604 + t * 330;
            const y = 318 + Math.sin(t * Math.PI) * 30 - t * 6;
            return <circle key={index} cx={x.toFixed(1)} cy={y.toFixed(1)} r="3.2" />;
          })}
        </g>
      </g>
      <g data-co-depth="1">
        <path
          className="co-horizon__near"
          d="M0 452c180-46 380-58 600-40 90 7 150 32 250 34 200 4 400-40 590-22v98H0z"
        />
        <path
          className="co-horizon__path"
          d="M700 520c10-40 30-66 58-88 12-10 10-24-4-36l22 2c20 14 24 30 8 44-24 22-30 44-28 78z"
        />
      </g>
    </svg>
  );
}

/** Puntos de fondo de una lámina: siempre los mismos para el mismo número. */
function plateStars(index: number) {
  const random = createRandom(index * 97 + 13);
  return Array.from({ length: 26 }, (_, star) => ({
    key: star,
    cx: (random() * 200).toFixed(1),
    cy: (random() * 190).toFixed(1),
    r: (0.5 + random() * 1.1).toFixed(2),
    style: { opacity: (0.35 + random() * 0.65).toFixed(2) } as CSSProperties,
  }));
}

const MOTIFS = [
  // Luna creciente sobre los cerros.
  <g key="moon">
    <path className="co-plate__gold" d="M128 46a38 38 0 1 0 22 68 44 44 0 0 1-22-68z" />
    <path className="co-plate__hill" d="M0 204c40-22 80-26 120-10 30 12 54 6 80-8v64H0z" />
  </g>,
  // Planeta con anillo.
  <g key="planet">
    <circle className="co-plate__gold" cx="100" cy="112" r="34" />
    <ellipse
      className="co-plate__ring"
      cx="100"
      cy="112"
      rx="66"
      ry="16"
      transform="rotate(-18 100 112)"
    />
    <circle className="co-plate__soft" cx="158" cy="60" r="6" />
  </g>,
  // Cometa.
  <g key="comet">
    <path className="co-plate__trail" d="M150 60 28 158l8 6L158 70z" />
    <path className="co-plate__gold" d={SPARK} transform="translate(136 44) scale(1.4)" />
    <path className="co-plate__hill" d="M0 214c50-18 110-18 200 4v32H0z" />
  </g>,
  // Dos personas mirando el cielo.
  <g key="couple">
    <path className="co-plate__ring" d="M40 70 78 44l40 30 44-36" />
    <circle className="co-plate__gold" cx="40" cy="70" r="4" />
    <circle className="co-plate__gold" cx="78" cy="44" r="5" />
    <circle className="co-plate__gold" cx="118" cy="74" r="4" />
    <circle className="co-plate__gold" cx="162" cy="38" r="5" />
    <path className="co-plate__hill" d="M0 210c60-24 130-24 200-4v44H0z" />
    <path
      className="co-plate__figure"
      d="M84 206c0-16 2-28 8-28s8 12 8 28zM92 174a7 7 0 1 1 .1 0zM104 206c0-18 2-32 9-32s9 14 9 32zM113 170a7.5 7.5 0 1 1 .1 0z"
    />
  </g>,
  // Observatorio.
  <g key="dome">
    <path className="co-plate__hill" d="M0 214c70-20 130-20 200 0v36H0z" />
    <path className="co-plate__figure" d="M62 214v-40a38 38 0 0 1 76 0v40z" />
    <path className="co-plate__gold" d="M96 138 132 90l10 8-34 46z" />
    <path className="co-plate__gold" d={SPARK} transform="translate(146 52) scale(.9)" />
  </g>,
  // Fases de la luna.
  <g key="phases">
    <circle className="co-plate__ring" cx="40" cy="112" r="17" />
    <path className="co-plate__gold" d="M100 90a22 22 0 0 1 0 44 30 30 0 0 0 0-44z" />
    <circle className="co-plate__gold" cx="160" cy="112" r="17" />
    <path className="co-plate__gold" d="M40 95a17 17 0 0 0 0 34 9 17 0 0 1 0-34z" />
    <path className="co-plate__ring" d="M14 160h172" />
  </g>,
];

/**
 * Lámina de muestra: una pequeña escena nocturna. Va donde irían las fotos de
 * la pareja mientras no las suben (historia, esfera y tiras del álbum).
 */
export function Plate({ index, label }: { index: number; label?: string }) {
  return (
    <svg
      className="co-plate"
      viewBox="0 0 200 250"
      preserveAspectRatio="xMidYMid slice"
      data-tone={index % 3}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <rect className="co-plate__sky" width="200" height="250" />
      {plateStars(index).map(({ key, ...dot }) => (
        <circle key={key} className="co-plate__dot" {...dot} />
      ))}
      {MOTIFS[index % MOTIFS.length]}
    </svg>
  );
}

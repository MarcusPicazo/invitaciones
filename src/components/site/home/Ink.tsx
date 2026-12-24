import type { CSSProperties } from 'react';

import { ViewProgress } from './ViewProgress';

/**
 * Transiciones entre capítulos de tinta y capítulos de papel.
 *
 * - `InkBrush`: de tinta a papel con una **máscara de pincelada** (The
 *   Renaissance Edition, FOLLOW.ART): cinco brochazos de marfil con el borde
 *   deshilachado que se descubren con `clip-path` según el scroll, alternando
 *   el sentido, hasta dejar la página en papel.
 * - `InkCurtain`: de papel a tinta con una **cortina** de bandas que suben
 *   (`transform: scaleY`), para llegar al cierre.
 *
 * Las dos son adorno (`aria-hidden`) y solo CSS + una variable de avance; con
 * las animaciones apagadas quedan en su estado final.
 */

/** Generador determinista: el servidor y el navegador pintan la misma pincelada. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

/** Un brochazo de 100 × 24 con los bordes irregulares y las puntas deshilachadas. */
function brushPath(seed: number, flatBottom: boolean): string {
  const random = seeded(seed);
  const top: string[] = [];
  const bottom: string[] = [];
  for (let x = 0; x <= 100; x += 2.5) {
    const fray = x < 6 || x > 94 ? 5 : 2.2;
    top.push(`${x.toFixed(1)} ${(1 + random() * fray).toFixed(2)}`);
    bottom.unshift(`${x.toFixed(1)} ${(flatBottom ? 24 : 23 - random() * fray).toFixed(2)}`);
  }
  return `M${top.join(' L')} L${bottom.join(' L')} Z`;
}

const STROKES = [11, 23, 37, 53, 71].map((seed, index, all) => ({
  d: brushPath(seed, index === all.length - 1),
  index,
}));

export function InkBrush() {
  return (
    <ViewProgress className="st-pincel" from={0.95} to={0.1}>
      {STROKES.map(({ d, index }) => (
        <svg
          key={index}
          className="st-pincel__trazo"
          viewBox="0 0 100 24"
          preserveAspectRatio="none"
          style={{ '--i': index } as CSSProperties}
        >
          <path d={d} />
        </svg>
      ))}
    </ViewProgress>
  );
}

const BANDS = [0, 1, 2, 3, 4, 5];

export function InkCurtain() {
  return (
    <ViewProgress className="st-telon" from={1} to={0.35}>
      {BANDS.map((band) => (
        <span key={band} className="st-telon__banda" style={{ '--i': band } as CSSProperties} />
      ))}
    </ViewProgress>
  );
}

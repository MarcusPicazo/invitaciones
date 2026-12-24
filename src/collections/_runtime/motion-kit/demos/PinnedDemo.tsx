'use client';

import { useRef } from 'react';

import type { Locale } from '@/i18n/locales';

import { Pinned, usePinnedProgress } from '../Pinned';
import { SceneTransition } from '../SceneTransition';

import './group-c.css';

const SAMPLE = {
  en: {
    label: 'Pinned scene sample',
    kicker: 'The place',
    title: 'Ex Convento',
    steps: [
      'Doors at five.',
      'Vows at six, under the arches.',
      'Dinner when the light turns gold.',
    ],
    after: 'Then, the party.',
  },
  es: {
    label: 'Escena fijada de muestra',
    kicker: 'El lugar',
    title: 'Ex Convento',
    steps: [
      'Puertas a las cinco.',
      'Votos a las seis, bajo los arcos.',
      'Cena cuando la luz se vuelve oro.',
    ],
    after: 'Después, la fiesta.',
  },
} satisfies Record<
  Locale,
  { label: string; kicker: string; title: string; steps: string[]; after: string }
>;

/** Lee el avance con el gancho, sin volver a renderizar. */
function Meter() {
  const ref = useRef<HTMLOutputElement>(null);
  usePinnedProgress((progress, { pinned }) => {
    if (ref.current)
      ref.current.textContent = `${progress.toFixed(2)} · ${pinned ? 'pinned' : 'flow'}`;
  });
  return (
    <output ref={ref} className="mkc-out mkc-pinned__meter" data-testid="pinned-progress">
      0.00
    </output>
  );
}

/**
 * Tres pantallas fijadas: la ventana crece hasta quedar a sangre (`--p`), el
 * sol baja y las tres líneas se relevan por pasos (`data-step`). Al final, una
 * transición con `hold` la cubre sin que la escena se mueva.
 */
export default function PinnedDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  return (
    <div className="mkc-bleed">
      <Pinned length={3} marks={[0.3, 0.6]} snap label={sample.label} className="mkc-pinned">
        <Meter />
        <div className="mkc-pinned__window" aria-hidden="true">
          <span className="mkc-pinned__sky" />
          <span className="mkc-pinned__sun" />
          <span className="mkc-pinned__arches" />
        </div>
        <div className="mkc-pinned__copy">
          <p className="mkc-kicker">{sample.kicker}</p>
          <h3 className="mkc-title">{sample.title}</h3>
          <ol className="mkc-pinned__steps">
            {sample.steps.map((step, index) => (
              <li key={step} data-at={index}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </Pinned>
      {/* `hold`: la escena fijada sigue quieta debajo mientras la ola la cubre. */}
      <SceneTransition preset="wave" hold travel={0.8} to="#1c2233" accent="#f6c66f" />
      <section className="mkc-pinned__after">
        <p className="mkc-title">{sample.after}</p>
      </section>
    </div>
  );
}

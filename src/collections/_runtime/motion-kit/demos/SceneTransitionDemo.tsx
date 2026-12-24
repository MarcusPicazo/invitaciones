'use client';

import { useRef, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import {
  SceneTransition,
  TRANSITION_PRESETS,
  type TransitionMode,
  type TransitionPreset,
} from '../SceneTransition';

import './group-c.css';

const SAMPLE = {
  en: {
    presets: 'Transition',
    mode: 'Mode',
    one: {
      kicker: 'Chapter one',
      title: 'The long way round',
      line: 'Eleven years, two cities, one borrowed umbrella.',
    },
    two: {
      kicker: 'Chapter two',
      title: 'The place',
      line: 'A cloister in Oaxaca, open to the sky.',
    },
    three: { kicker: 'Chapter three', title: 'Say yes', line: 'Before the first of March.' },
    entering: 'II',
  },
  es: {
    presets: 'Transición',
    mode: 'Modo',
    one: {
      kicker: 'Capítulo uno',
      title: 'El camino largo',
      line: 'Once años, dos ciudades, un paraguas prestado.',
    },
    two: {
      kicker: 'Capítulo dos',
      title: 'El lugar',
      line: 'Un claustro en Oaxaca, abierto al cielo.',
    },
    three: { kicker: 'Capítulo tres', title: 'Di que sí', line: 'Antes del primero de marzo.' },
    entering: 'II',
  },
} satisfies Record<Locale, unknown>;

const MODES: TransitionMode[] = ['scrub', 'play'];

/**
 * Tres capítulos separados por la transición elegida. La primera lleva dentro
 * la entrada del capítulo siguiente; la segunda es solo color.
 */
export default function SceneTransitionDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  const [preset, setPreset] = useState<TransitionPreset>('brush');
  const [mode, setMode] = useState<TransitionMode>('scrub');
  const output = useRef<HTMLOutputElement>(null);

  return (
    <div className="mkc-st">
      <div className="mkc-row" role="group" aria-label={sample.presets}>
        {TRANSITION_PRESETS.map((name) => (
          <button
            key={name}
            type="button"
            className="mkc-btn"
            data-testid={`st-${name}`}
            aria-pressed={preset === name}
            onClick={() => setPreset(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mkc-row" role="group" aria-label={sample.mode}>
        {MODES.map((name) => (
          <button
            key={name}
            type="button"
            className="mkc-btn"
            data-testid={`st-mode-${name}`}
            aria-pressed={mode === name}
            onClick={() => setMode(name)}
          >
            {name}
          </button>
        ))}
        <output ref={output} className="mkc-out" data-testid="st-progress">
          0.00
        </output>
      </div>

      <div className="mkc-st__piece">
        <section className="mkc-chapter mkc-chapter--one">
          <p className="mkc-kicker">{sample.one.kicker}</p>
          <h3 className="mkc-title">{sample.one.title}</h3>
          <p className="mkc-line">{sample.one.line}</p>
        </section>

        <SceneTransition
          key={`a-${preset}-${mode}`}
          preset={preset}
          mode={mode}
          to="#1c2233"
          ink="#f3ead8"
          accent="#d9a441"
          from="#f3ead8"
          onProgress={(progress) => {
            if (output.current) output.current.textContent = progress.toFixed(2);
          }}
        >
          <p className="mkc-numeral" aria-hidden="true">
            {sample.entering}
          </p>
        </SceneTransition>

        <section className="mkc-chapter mkc-chapter--two">
          <p className="mkc-kicker">{sample.two.kicker}</p>
          <h3 className="mkc-title">{sample.two.title}</h3>
          <p className="mkc-line">{sample.two.line}</p>
        </section>

        <SceneTransition
          key={`b-${preset}-${mode}`}
          preset={preset}
          mode={mode}
          to="#c96a4f"
          ink="#1d1a16"
          accent="#f3ead8"
          from="#1c2233"
          origin={[0.5, 0.62]}
        />

        <section className="mkc-chapter mkc-chapter--three">
          <p className="mkc-kicker">{sample.three.kicker}</p>
          <h3 className="mkc-title">{sample.three.title}</h3>
          <p className="mkc-line">{sample.three.line}</p>
        </section>
      </div>
    </div>
  );
}

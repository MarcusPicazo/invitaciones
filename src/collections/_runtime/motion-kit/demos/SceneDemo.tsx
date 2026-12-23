'use client';

import { useRef } from 'react';

import type { Locale } from '@/i18n/locales';

import { Scene, SceneLayer } from '../Scene';

import './group-a.css';

const SAMPLE = {
  en: {
    label: 'Scene sample',
    eyebrow: 'Our story',
    title: 'From the first coffee to the last dance',
    first: '2017 · A borrowed umbrella',
    second: '2021 · A yes by the sea',
    third: '2027 · See you at the altar',
  },
  es: {
    label: 'Escena de muestra',
    eyebrow: 'Nuestra historia',
    title: 'Del primer café al último baile',
    first: '2017 · Un paraguas prestado',
    second: '2021 · Un sí frente al mar',
    third: '2027 · Nos vemos en el altar',
  },
} satisfies Record<Locale, Record<string, string>>;

/** Escena fijada de dos pantallas: cielo, luna, texto y colinas a distinta profundidad. */
export default function SceneDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  const output = useRef<HTMLOutputElement>(null);

  return (
    <div className="mkd-scene-wrap">
      <output ref={output} className="mkd-out mkd-scene-out" data-testid="scene-progress">
        0.00
      </output>
      <Scene
        length={2}
        label={sample.label}
        className="mkd-scene"
        onProgress={(progress) => {
          if (output.current) output.current.textContent = progress.toFixed(2);
        }}
      >
        <SceneLayer depth={0} backdrop decorative className="mkd-scene__sky" />
        <SceneLayer depth={0.25} backdrop decorative className="mkd-scene__moon-layer">
          <span className="mkd-scene__moon" />
        </SceneLayer>
        <SceneLayer depth={0.5} className="mkd-scene__copy">
          <p className="mkd-eyebrow">{sample.eyebrow}</p>
          <h3 className="mkd-display">{sample.title}</h3>
          <ol className="mkd-scene__steps">
            <li>{sample.first}</li>
            <li>{sample.second}</li>
            <li>{sample.third}</li>
          </ol>
        </SceneLayer>
        <SceneLayer depth={1} backdrop decorative className="mkd-scene__hills-layer">
          <svg className="mkd-scene__hills" viewBox="0 0 1200 300" preserveAspectRatio="none">
            <path
              d="M0 190C180 90 300 250 480 170S760 60 940 160s180 40 260 10V300H0Z"
              fill="currentColor"
              opacity="0.55"
            />
            <path
              d="M0 240C160 170 320 290 520 220s300-90 460-20 160 30 220 10V300H0Z"
              fill="currentColor"
            />
          </svg>
        </SceneLayer>
      </Scene>
    </div>
  );
}

'use client';

import { useRef, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { ease, progressIn } from '../easings';
import { Intro, type IntroHandle } from '../Intro';
import { getKitTranslator } from '../messages';
import { useMotionLevel } from '../MotionLevel';

import './group-a.css';

const SAMPLE = {
  en: {
    guest: 'Dear Camila',
    names: 'Elena & Mateo',
    date: 'October 18, 2027',
    monogram: 'E · M',
    hero: 'We are getting married',
    place: 'Hacienda San Gabriel, Cuernavaca',
    reset: 'Show the arrival again',
    full: 'Open full screen',
  },
  es: {
    guest: 'Querida Camila',
    names: 'Elena y Mateo',
    date: '18 de octubre de 2027',
    monogram: 'E · M',
    hero: 'Nos casamos',
    place: 'Hacienda San Gabriel, Cuernavaca',
    reset: 'Volver a la llegada',
    full: 'Abrir a pantalla completa',
  },
} satisfies Record<Locale, Record<string, string>>;

/** Ritual de entrada dentro de un marco de teléfono (`contained`). */
export default function IntroDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const sample = SAMPLE[locale];
  const level = useMotionLevel();
  const intro = useRef<IntroHandle>(null);
  const frame = useRef<HTMLDivElement>(null);
  const fullWrap = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  const [fullRun, setFullRun] = useState(0);
  const [log, setLog] = useState('gate');

  const labels = {
    label: t('intro.label'),
    withSound: t('intro.withSound'),
    withoutSound: t('intro.withoutSound'),
    enter: t('intro.enter'),
    skip: t('intro.skip'),
  };
  const gate = (
    <>
      <p className="mkd-eyebrow">{sample.guest}</p>
      <p className="mkd-display">{sample.names}</p>
      <p className="mkd-small">{sample.date}</p>
    </>
  );
  const opening = (
    <div className="mkd-intro__opening">
      <span className="mkd-intro__leaf mkd-intro__leaf--left" />
      <span className="mkd-intro__leaf mkd-intro__leaf--right" />
      <span className="mkd-intro__mono">
        {sample.monogram}
        <span className="mkd-intro__rule" />
      </span>
    </div>
  );
  /** Las hojas se abren en la segunda mitad, con la curva de las cortinas. */
  const openLeaves = (target: HTMLElement | null) => (progress: number) => {
    const open = ease.riot(progressIn(progress, 0.52, 1));
    target?.style.setProperty('--mkd-open', open.toFixed(4));
  };

  return (
    <div className="mkd-stack">
      <div ref={frame} className="mkd-phone">
        <div className="mkd-intro-piece">
          <p className="mkd-eyebrow">{sample.hero}</p>
          <p className="mkd-display">{sample.names}</p>
          <p className="mkd-small">{sample.date}</p>
          <p className="mkd-small">{sample.place}</p>
        </div>
        <Intro
          key={run}
          ref={intro}
          contained
          sound
          duration={4}
          className="mkd-intro"
          labels={labels}
          gate={gate}
          onEnter={(withSound) => setLog(withSound ? 'opening:sound' : 'opening:silent')}
          onDone={() => setLog('done')}
          onProgress={(progress) => openLeaves(frame.current)(progress)}
        >
          {opening}
        </Intro>
      </div>
      <div className="mkd-row">
        {level !== 'minimo' ? (
          <button
            type="button"
            className="mkd-btn"
            data-testid="intro-replay"
            onClick={() => {
              if (intro.current?.replay()) setLog('opening:replay');
            }}
          >
            {t('intro.replay')}
          </button>
        ) : null}
        <button
          type="button"
          className="mkd-btn"
          data-testid="intro-reset"
          onClick={() => {
            frame.current?.style.removeProperty('--mkd-open');
            setRun((value) => value + 1);
            setLog('gate');
          }}
        >
          {sample.reset}
        </button>
        <button
          type="button"
          className="mkd-btn"
          data-testid="intro-full"
          onClick={() => {
            fullWrap.current?.style.removeProperty('--mkd-open');
            setFullRun((value) => value + 1);
          }}
        >
          {sample.full}
        </button>
        <output className="mkd-out" data-testid="intro-log">
          {log}
        </output>
      </div>
      {/* La misma apertura sin `contained`: tapa la ventana, bloquea el scroll y retiene el foco. */}
      <div ref={fullWrap} className="mkd-contents">
        {fullRun > 0 ? (
          <Intro
            key={fullRun}
            className="mkd-intro"
            labels={labels}
            gate={gate}
            onEnter={() => setLog('full:opening')}
            onDone={() => setLog('full:done')}
            onProgress={(progress) => openLeaves(fullWrap.current)(progress)}
          >
            {opening}
          </Intro>
        ) : null}
      </div>
    </div>
  );
}

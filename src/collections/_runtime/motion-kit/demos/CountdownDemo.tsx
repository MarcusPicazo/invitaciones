'use client';

import { useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { Countdown, COUNTDOWN_SKINS, type CountdownLabels, type CountdownSkin } from '../Countdown';

import { demoDisplay } from './groupCFonts';

import './group-c.css';

const plural = (one: string, other: string) => (value: number) => (value === 1 ? one : other);

const SAMPLE = {
  en: {
    skins: 'Skin',
    kicker: 'Until the first dance',
    labels: {
      days: plural('day', 'days'),
      hours: plural('hour', 'hours'),
      minutes: plural('minute', 'minutes'),
      seconds: plural('second', 'seconds'),
      done: 'Today is the day',
      soon: 'Less than a minute',
    },
  },
  es: {
    skins: 'Piel',
    kicker: 'Para el primer baile',
    labels: {
      days: plural('día', 'días'),
      hours: plural('hora', 'horas'),
      minutes: plural('minuto', 'minutos'),
      seconds: plural('segundo', 'segundos'),
      done: 'Hoy es el día',
      soon: 'Menos de un minuto',
    },
  },
} satisfies Record<Locale, { skins: string; kicker: string; labels: CountdownLabels }>;

/** Faltan siempre 86 días y pico: la demo no depende del día en que se abra. */
const startTarget = () => Date.now() + ((86 * 24 + 5) * 60 + 42) * 60 * 1000 + 30_000;

/** La misma fecha con las seis pieles. */
export default function CountdownDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  const [skin, setSkin] = useState<CountdownSkin>('constellation');
  const [target] = useState(startTarget);

  return (
    <div className={demoDisplay.variable}>
      <div className="mkc-row" role="group" aria-label={sample.skins}>
        {COUNTDOWN_SKINS.map((name) => (
          <button
            key={name}
            type="button"
            className="mkc-btn"
            data-testid={`countdown-${name}`}
            aria-pressed={skin === name}
            onClick={() => setSkin(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mkc-bleed mkc-cd" data-skin={skin}>
        <p className="mkc-kicker">{sample.kicker}</p>
        <Countdown target={target} skin={skin} labels={sample.labels} />
      </div>
    </div>
  );
}

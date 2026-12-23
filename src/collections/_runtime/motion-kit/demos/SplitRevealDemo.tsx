'use client';

import { useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { SplitReveal } from '../SplitReveal';

import './group-a.css';

const SAMPLE = {
  en: {
    title: 'Two families, one long table',
    quote:
      'We met on a rainy Tuesday, sharing an umbrella neither of us owned. Ten years later we still argue about who should return it.',
    words: 'Dinner, dancing and a sunrise we will not forget',
    date: 'OCTOBER 18 2027 · 5:30 PM',
    again: 'Run again',
    scrollNote: 'This one comes undone when it leaves the screen',
  },
  es: {
    title: 'Dos familias, una mesa larga',
    quote:
      'Nos conocimos un martes de lluvia, compartiendo un paraguas que no era de ninguno. Diez años después seguimos discutiendo quién debe devolverlo.',
    words: 'Cena, baile y un amanecer que no vamos a olvidar',
    date: '18 OCTUBRE 2027 · 17:30 H',
    again: 'Repetir',
    scrollNote: 'Este se deshace cuando sale de la pantalla',
  },
} satisfies Record<Locale, Record<string, string>>;

/** Letras con máscara, líneas, palabras que se deshacen al salir y "decode". */
export default function SplitRevealDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  const [run, setRun] = useState(0);

  return (
    <div className="mkd-stack mkd-split" key={run}>
      <SplitReveal as="h3" className="mkd-display" text={sample.title} by="chars" mask />
      <SplitReveal as="p" className="mkd-lead" text={sample.quote} by="lines" mask delay={0.15} />
      <SplitReveal as="p" className="mkd-mono" text={sample.date} scramble prepaint delay={0.3} />
      <div className="mkd-row">
        <button
          type="button"
          className="mkd-btn"
          data-testid="split-again"
          onClick={() => setRun((value) => value + 1)}
        >
          {sample.again}
        </button>
      </div>
      <div className="mkd-split__far">
        <p className="mkd-small">{sample.scrollNote}</p>
        <SplitReveal
          as="p"
          className="mkd-display mkd-display--small"
          text={sample.words}
          by="words"
          once={false}
        />
      </div>
    </div>
  );
}

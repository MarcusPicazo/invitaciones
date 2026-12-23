'use client';

import { useEffect, useRef, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { CinemaMode, useAnchors } from '../Anchors';
import { getKitTranslator } from '../messages';
import { useMotionLevel } from '../MotionLevel';

import './group-a.css';

const SAMPLE = {
  en: {
    panels: [
      ['I', 'The ceremony', 'Parroquia de San Miguel · 5:30 pm'],
      ['II', 'The toast', 'Garden terrace · 7:00 pm'],
      ['III', 'The dinner', 'Main hall · 8:00 pm'],
      ['IV', 'The dance', 'Until the sun comes up'],
    ],
    off: 'Soft anchors and cinema mode only exist at the "cine" level. Here the page scrolls normally.',
    on: 'Scroll a little and let go: the page lands on the nearest panel.',
  },
  es: {
    panels: [
      ['I', 'La ceremonia', 'Parroquia de San Miguel · 17:30 h'],
      ['II', 'El brindis', 'Terraza del jardín · 19:00 h'],
      ['III', 'La cena', 'Salón principal · 20:00 h'],
      ['IV', 'El baile', 'Hasta que salga el sol'],
    ],
    off: 'Las anclas suaves y el modo cine solo existen en el nivel "cine". Aquí la página se desplaza normal.',
    on: 'Desplázate un poco y suelta: la página aterriza en el panel más cercano.',
  },
} satisfies Record<Locale, { panels: [string, string, string][]; off: string; on: string }>;

const SELECTOR = '[data-mkd-anchor]';

/** Cuatro paneles a pantalla completa con anclas suaves y el botón de modo cine. */
export default function AnchorsDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const sample = SAMPLE[locale];
  const level = useMotionLevel();
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);

  // En el tablero completo, las anclas solo se encienden cerca de esta demostración.
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => setNear(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '20% 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useAnchors({ selector: SELECTOR, enabled: near });

  return (
    <div ref={root} className="mkd-anchors">
      <div className="mkd-anchors__bar">
        <CinemaMode
          selector={SELECTOR}
          onChange={setPlaying}
          labels={{
            cinema: t('anchors.cinema'),
            pause: t('anchors.pause'),
            label: t('anchors.label'),
          }}
        />
        <span className="mkd-small" data-testid="anchors-state">
          {level === 'cine' ? sample.on : sample.off}
        </span>
        <output className="mkd-out" data-testid="anchors-playing">
          {playing ? 'playing' : 'idle'}
        </output>
      </div>
      {sample.panels.map(([numeral, title, detail], index) => (
        <section
          key={numeral}
          className="mkd-anchors__panel"
          data-tone={index % 2}
          data-mkd-anchor=""
        >
          <span className="mkd-anchors__numeral" aria-hidden="true">
            {numeral}
          </span>
          <h3 className="mkd-display">{title}</h3>
          <p className="mkd-lead">{detail}</p>
        </section>
      ))}
    </div>
  );
}

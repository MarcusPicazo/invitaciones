'use client';

import { useRef, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { getKitTranslator } from '../messages';
import { Stories, type StoriesHandle } from '../Stories';

import './group-a.css';

const SAMPLE = {
  en: {
    label: 'Party summary',
    cards: [
      ['Your night in numbers', '173', 'photos shared by the guests'],
      ['Most danced song', '“La Bikina”', 'played three times'],
      ['Last one on the dance floor', 'Uncle Rubén', '4:12 am'],
      ['Thank you for coming', 'Elena & Mateo', 'The album stays open all year'],
    ],
    link: 'Open the album',
    restart: 'Start over',
    ended: 'onEnd',
  },
  es: {
    label: 'Resumen de la fiesta',
    cards: [
      ['Tu noche en números', '173', 'fotos compartidas por los invitados'],
      ['La canción más bailada', '«La Bikina»', 'sonó tres veces'],
      ['El último en la pista', 'El tío Rubén', '4:12 de la mañana'],
      ['Gracias por venir', 'Elena y Mateo', 'El álbum sigue abierto todo el año'],
    ],
    link: 'Abrir el álbum',
    restart: 'Volver a empezar',
    ended: 'onEnd',
  },
} satisfies Record<
  Locale,
  { label: string; cards: [string, string, string][]; link: string; restart: string; ended: string }
>;

/** "Wrapped" de la fiesta en cuatro tarjetas con avance automático. */
export default function StoriesDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const sample = SAMPLE[locale];
  const stories = useRef<StoriesHandle>(null);
  const [index, setIndex] = useState(0);
  const [ends, setEnds] = useState(0);

  return (
    <div className="mkd-stack">
      <Stories
        ref={stories}
        className="mkd-stories"
        label={sample.label}
        autoAdvanceMs={4500}
        labels={{
          next: t('stories.next'),
          previous: t('stories.previous'),
          pause: t('stories.pause'),
          play: t('stories.play'),
          progress: (current, total) => t('stories.progress', { current, total }),
        }}
        onChange={setIndex}
        onEnd={() => setEnds((value) => value + 1)}
      >
        {sample.cards.map(([eyebrow, big, detail], cardIndex) => (
          <div key={eyebrow} className="mkd-story" data-tone={cardIndex % 4}>
            <p className="mkd-eyebrow">{eyebrow}</p>
            <p className="mkd-display">{big}</p>
            <p className="mkd-small">{detail}</p>
            {cardIndex === sample.cards.length - 1 ? (
              <a
                className="mkd-btn mkd-btn--light"
                href="#mkd-stories-album"
                data-testid="stories-link"
              >
                {sample.link}
              </a>
            ) : null}
          </div>
        ))}
      </Stories>
      <div className="mkd-row" id="mkd-stories-album">
        <button
          type="button"
          className="mkd-btn"
          data-testid="stories-restart"
          onClick={() => stories.current?.goTo(0)}
        >
          {sample.restart}
        </button>
        <output className="mkd-out" data-testid="stories-index">
          {index + 1} / {sample.cards.length}
        </output>
        <output className="mkd-out" data-testid="stories-ends">
          {sample.ended}: {ends}
        </output>
      </div>
    </div>
  );
}

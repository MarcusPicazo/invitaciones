'use client';

import { useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { getKitTranslator } from '../messages';
import { Track } from '../Track';

import './group-a.css';

const SAMPLE = {
  en: {
    label: 'Court of honor',
    people: [
      ['Valeria', 'Maid of honor'],
      ['Santiago', 'Best man'],
      ['Renata', 'Bridesmaid'],
      ['Emilio', 'Groomsman'],
      ['Ximena', 'Bridesmaid'],
      ['Leonardo', 'Groomsman'],
      ['Regina', 'Flower girl'],
      ['Matías', 'Ring bearer'],
    ],
  },
  es: {
    label: 'Corte de honor',
    people: [
      ['Valeria', 'Dama de honor'],
      ['Santiago', 'Padrino'],
      ['Renata', 'Dama'],
      ['Emilio', 'Chambelán'],
      ['Ximena', 'Dama'],
      ['Leonardo', 'Chambelán'],
      ['Regina', 'Pajecita'],
      ['Matías', 'Paje de anillos'],
    ],
  },
} satisfies Record<Locale, { label: string; people: [string, string][] }>;

/** Corte de honor: fijada en escritorio + cine; scroll horizontal nativo en lo demás. */
export default function TrackDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const sample = SAMPLE[locale];
  const [index, setIndex] = useState(0);

  return (
    <div className="mkd-track">
      <output className="mkd-out mkd-track__out" data-testid="track-index">
        {index + 1} / {sample.people.length}
      </output>
      <Track
        label={sample.label}
        labels={{ previous: t('track.previous'), next: t('track.next'), hint: t('track.hint') }}
        onIndexChange={setIndex}
      >
        {sample.people.map(([name, role], personIndex) => (
          <article key={name} className="mkd-card" data-tone={personIndex % 3}>
            <span className="mkd-card__number" aria-hidden="true">
              {String(personIndex + 1).padStart(2, '0')}
            </span>
            <h3 className="mkd-card__name">{name}</h3>
            <p className="mkd-small">{role}</p>
          </article>
        ))}
      </Track>
    </div>
  );
}

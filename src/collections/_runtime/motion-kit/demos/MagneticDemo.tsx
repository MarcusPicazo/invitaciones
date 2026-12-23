'use client';

import { useRef } from 'react';

import type { Locale } from '@/i18n/locales';

import { useFinePointer } from '../../environment';
import { Cursor, Magnetic } from '../Magnetic';
import { useMotionLevel } from '../MotionLevel';

import './group-a.css';

const SAMPLE = {
  en: {
    confirm: 'Confirm attendance',
    map: 'See the map',
    photos: ['Ceremony', 'Dinner', 'Dance floor'],
    view: 'View',
    off: 'Magnetic buttons and the custom cursor only exist with a mouse and at the "cine" level.',
    on: 'Move the mouse over the buttons and the photos.',
  },
  es: {
    confirm: 'Confirmar asistencia',
    map: 'Ver el mapa',
    photos: ['Ceremonia', 'Cena', 'Pista de baile'],
    view: 'Ver',
    off: 'Los botones magnéticos y el cursor propio solo existen con mouse y en el nivel "cine".',
    on: 'Pasa el mouse por los botones y las fotos.',
  },
} satisfies Record<Locale, unknown>;

/** Dos botones magnéticos y una zona con cursor propio que crece sobre las fotos. */
export default function MagneticDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  const zone = useRef<HTMLDivElement>(null);
  const finePointer = useFinePointer();
  const level = useMotionLevel();
  const active = finePointer && level === 'cine';

  return (
    <div ref={zone} className="mkd-stack mkd-magnetic" data-active={active ? '' : undefined}>
      <p className="mkd-small" data-testid="magnetic-state">
        {active ? sample.on : sample.off}
      </p>
      <div className="mkd-row">
        <Magnetic strength={0.4}>
          <button
            type="button"
            className="mkd-btn mkd-btn--solid"
            data-cursor=""
            data-testid="magnetic-a"
          >
            {sample.confirm}
          </button>
        </Magnetic>
        <Magnetic strength={0.25} max={16}>
          <button type="button" className="mkd-btn" data-cursor="" data-testid="magnetic-b">
            {sample.map}
          </button>
        </Magnetic>
      </div>
      <div className="mkd-row">
        {sample.photos.map((photo, index) => (
          <div
            key={photo}
            className="mkd-tile"
            data-tone={index % 3}
            data-cursor=""
            data-cursor-label={sample.view}
          >
            <span className="mkd-small">{photo}</span>
          </div>
        ))}
      </div>
      <Cursor within={zone} />
    </div>
  );
}

'use client';

import { useRef, type CSSProperties } from 'react';

import type { Locale } from '@/i18n/locales';

import { getKitTranslator } from '../messages';
import { Tilt, useTiltPermission } from '../Tilt';

import './group-a.css';

const SAMPLE = {
  en: {
    names: 'Sofía',
    event: 'My fifteenth birthday',
    hint: 'Move the mouse, tilt the phone or drag the card.',
  },
  es: {
    names: 'Sofía',
    event: 'Mis XV años',
    hint: 'Mueve el mouse, inclina el teléfono o arrastra la tarjeta.',
  },
} satisfies Record<Locale, Record<string, string>>;

const depth = (value: number) => ({ '--mk-depth': value }) as CSSProperties;

/** Tarjeta con tres capas que siguen al mouse, al giroscopio o al arrastre. */
export default function TiltDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const sample = SAMPLE[locale];
  const permission = useTiltPermission();
  const output = useRef<HTMLOutputElement>(null);

  return (
    <div className="mkd-stack">
      <Tilt
        className="mkd-tilt"
        scope="window"
        onTilt={({ x, y }) => {
          if (output.current) output.current.textContent = `${x.toFixed(2)} · ${y.toFixed(2)}`;
        }}
      >
        <div className="mkd-tilt__card">
          <span className="mkd-tilt__halo mk-tilt__layer" style={depth(0.3)} aria-hidden="true" />
          <span className="mkd-tilt__crown mk-tilt__layer" style={depth(1)} aria-hidden="true">
            <svg viewBox="0 0 120 70" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M8 62 16 18l24 26L60 8l20 36 24-26 8 44Z" strokeLinejoin="round" />
              <circle cx="60" cy="8" r="4" fill="currentColor" />
              <circle cx="16" cy="18" r="3" fill="currentColor" />
              <circle cx="104" cy="18" r="3" fill="currentColor" />
            </svg>
          </span>
          <div className="mkd-tilt__text mk-tilt__layer" style={depth(0.6)}>
            <p className="mkd-display">{sample.names}</p>
            <p className="mkd-eyebrow">{sample.event}</p>
          </div>
        </div>
      </Tilt>
      <div className="mkd-row">
        {permission.state === 'prompt' ? (
          <button
            type="button"
            className="mkd-btn"
            data-testid="tilt-allow"
            onClick={() => void permission.request()}
          >
            {t('tilt.allow')}
          </button>
        ) : null}
        <output ref={output} className="mkd-out" data-testid="tilt-value">
          0.00 · 0.00
        </output>
        <span className="mkd-small">{sample.hint}</span>
      </div>
    </div>
  );
}

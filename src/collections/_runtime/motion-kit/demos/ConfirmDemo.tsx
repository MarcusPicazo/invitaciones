'use client';

import { useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { ConfirmRitual } from '../Confirm';
import { CONFIRM_VARIANTS, type ConfirmVariant } from '../confirm.logic';
import type { CueName } from '../cues.logic';
import { getKitTranslator } from '../messages';

import './group-b.css';

/** Datos de muestra y rótulos del tablero interno. */
const COPY: Record<
  Locale,
  {
    monogram: string;
    ticket: string;
    already: string;
    locked: string;
    reset: string;
    cue: string;
    none: string;
  }
> = {
  en: {
    monogram: 'S&M',
    ticket: 'Admit one · Sofia & Mateo',
    already: 'Already confirmed (no replay)',
    locked: 'Locked (nothing chosen yet)',
    reset: 'Start over',
    cue: 'Last cue',
    none: 'none',
  },
  es: {
    monogram: 'S&M',
    ticket: 'Pase personal · Sofía y Mateo',
    already: 'Ya confirmado (sin repetir)',
    locked: 'Bloqueado (aún no elige)',
    reset: 'Empezar de nuevo',
    cue: 'Último cue',
    none: 'ninguno',
  },
};

export default function ConfirmDemo({ locale }: { locale: Locale }) {
  const t = getKitTranslator(locale);
  const copy = COPY[locale];
  const [done, setDone] = useState<Partial<Record<ConfirmVariant, boolean>>>({});
  const [cue, setCue] = useState<CueName | null>(null);
  const [round, setRound] = useState(0);

  const labels = (variant: ConfirmVariant) => ({
    prompt: t(`confirm.${variant}`),
    holding: t('confirm.holding'),
    tap: t('confirm.tap'),
    done: t('confirm.done'),
  });

  const motif = (variant: ConfirmVariant) =>
    variant === 'tear' ? (
      <span style={{ fontSize: '0.8rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
        {copy.ticket}
      </span>
    ) : variant === 'star' ? null : (
      <span style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>{copy.monogram}</span>
    );

  return (
    <div>
      <div className="mkb-grid" key={round}>
        {CONFIRM_VARIANTS.map((variant) => (
          <div key={variant} className="mkb-card" data-ritual={variant}>
            <h3>{variant}</h3>
            <ConfirmRitual
              variant={variant}
              labels={labels(variant)}
              done={Boolean(done[variant])}
              onConfirm={() => setDone((current) => ({ ...current, [variant]: true }))}
              onCue={setCue}
            >
              {motif(variant)}
            </ConfirmRitual>
          </div>
        ))}
        <div className="mkb-card" data-ritual="already">
          <h3>{copy.already}</h3>
          <ConfirmRitual variant="stamp" labels={labels('stamp')} done onConfirm={() => {}}>
            {motif('stamp')}
          </ConfirmRitual>
        </div>
        <div className="mkb-card" data-ritual="locked">
          <h3>{copy.locked}</h3>
          <ConfirmRitual variant="hold" labels={labels('hold')} disabled onConfirm={() => {}}>
            {motif('hold')}
          </ConfirmRitual>
        </div>
      </div>
      <div className="mkb-row" style={{ marginTop: 24 }}>
        <button
          type="button"
          className="mkb-btn"
          data-action="reset"
          onClick={() => {
            setDone({});
            setCue(null);
            setRound((value) => value + 1);
          }}
        >
          {copy.reset}
        </button>
        <output className="mkb-readout" data-testid="confirm-cue">
          {copy.cue}: {cue ?? copy.none}
        </output>
        <output className="mkb-readout" data-testid="confirm-done">
          {CONFIRM_VARIANTS.filter((variant) => done[variant]).join(' ')}
        </output>
      </div>
    </div>
  );
}

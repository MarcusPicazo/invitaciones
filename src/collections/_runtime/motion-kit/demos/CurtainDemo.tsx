'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import type { Locale } from '@/i18n/locales';

import {
  archPoints,
  Curtain,
  petalPoints,
  waveProfile,
  withViewTransition,
  type CurtainHandle,
  type CurtainMask,
  type CurtainVariant,
} from '../Curtain';

import './group-a.css';

const SAMPLE = {
  en: {
    chapters: ['The proposal', 'The ceremony', 'The party', 'The morning after'],
    chapter: 'Chapter',
    viewTransition: 'View Transition',
    monogram: 'E · M',
  },
  es: {
    chapters: ['La pedida', 'La ceremonia', 'La fiesta', 'La mañana siguiente'],
    chapter: 'Capítulo',
    viewTransition: 'View Transition',
    monogram: 'E · M',
  },
} satisfies Record<Locale, unknown>;

interface CurtainOption {
  id: string;
  variant: CurtainVariant;
  mask?: CurtainMask;
  origin?: readonly [number, number];
}

const OPTIONS: CurtainOption[] = [
  { id: 'bands', variant: 'bands' },
  { id: 'iris', variant: 'iris', origin: [0.5, 0.62] },
  { id: 'diagonal', variant: 'diagonal' },
  { id: 'petal', variant: 'mask', mask: { kind: 'shape', points: petalPoints() } },
  {
    id: 'arch',
    variant: 'mask',
    mask: { kind: 'shape', points: archPoints() },
    origin: [0.5, 0.7],
  },
  { id: 'wave', variant: 'mask', mask: { kind: 'edge', profile: waveProfile(), depth: 0.22 } },
];

/** Cada botón tapa el escenario con una variante y cambia de capítulo debajo. */
export default function CurtainDemo({ locale }: { locale: Locale }) {
  const sample = SAMPLE[locale];
  const curtains = useRef<Record<string, CurtainHandle | null>>({});
  const [chapter, setChapter] = useState(0);
  const [busy, setBusy] = useState('');
  const next = () => setChapter((value) => (value + 1) % sample.chapters.length);

  const play = async (id: string) => {
    setBusy(id);
    await curtains.current[id]?.play(next);
    setBusy('');
  };

  return (
    <div className="mkd-stack">
      <div className="mkd-stage" data-chapter={chapter % 2}>
        <p className="mkd-eyebrow">
          {sample.chapter} {chapter + 1}
        </p>
        <p className="mkd-display" data-testid="curtain-chapter">
          {sample.chapters[chapter]}
        </p>
        {OPTIONS.map((option) => (
          <Curtain
            key={option.id}
            ref={(handle) => {
              curtains.current[option.id] = handle;
            }}
            contained
            variant={option.variant}
            mask={option.mask}
            origin={option.origin}
            bands={6}
          >
            <span className="mkd-curtain-mono">{sample.monogram}</span>
          </Curtain>
        ))}
      </div>
      <div className="mkd-row">
        {OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className="mkd-btn"
            data-testid={`curtain-${option.id}`}
            aria-pressed={busy === option.id}
            onClick={() => void play(option.id)}
          >
            {option.id}
          </button>
        ))}
        <button
          type="button"
          className="mkd-btn"
          data-testid="curtain-vt"
          onClick={() => void withViewTransition(() => flushSync(next))}
        >
          {sample.viewTransition}
        </button>
      </div>
    </div>
  );
}

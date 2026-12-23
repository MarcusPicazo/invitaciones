'use client';

import { useRef, useState, type CSSProperties } from 'react';

import type { Locale } from '@/i18n/locales';

import { useMotionLevel } from '../MotionLevel';
import { Particles, type ParticlesHandle } from '../Particles';
import { PARTICLE_KINDS, type ParticleKind } from '../particles.logic';

import './group-b.css';

/** Textos de la demostración (tablero interno): rótulos de los controles y datos de muestra. */
const COPY: Record<
  Locale,
  {
    kinds: Record<ParticleKind, string>;
    burst: string;
    form: string;
    release: string;
    hint: string;
    off: string;
    title: string;
    monogram: string;
  }
> = {
  en: {
    kinds: {
      petals: 'Petals',
      fireflies: 'Fireflies',
      stars: 'Stars',
      confetti: 'Confetti',
      bubbles: 'Bubbles',
    },
    burst: 'Burst',
    form: 'Form the monogram',
    release: 'Let go',
    hint: 'Move your finger or cursor over the stage: they move away and come back.',
    off: 'At the “minimo” level the canvas is not mounted at all.',
    title: 'Sofia & Mateo',
    monogram: 'S & M',
  },
  es: {
    kinds: {
      petals: 'Pétalos',
      fireflies: 'Luciérnagas',
      stars: 'Estrellas',
      confetti: 'Confeti',
      bubbles: 'Burbujas',
    },
    burst: 'Ráfaga',
    form: 'Formar el monograma',
    release: 'Soltar',
    hint: 'Pasa el dedo o el cursor por el escenario: se apartan y vuelven.',
    off: 'En el nivel “minimo” el lienzo ni siquiera se monta.',
    title: 'Sofía y Mateo',
    monogram: 'S & M',
  },
};

const LOOKS: Record<ParticleKind, { stage: string; ink: string; colors: string[]; count: number }> =
  {
    petals: {
      stage: 'linear-gradient(180deg, #fbf3ee, #f4e1da)',
      ink: '#2b1a17',
      colors: ['#e8b4a6', '#c96a4f', '#d9a5b3', '#f0a98a'],
      count: 140,
    },
    fireflies: {
      stage: 'linear-gradient(180deg, #0f1f18, #1c3328)',
      ink: '#f1efe6',
      colors: ['#f7d774', '#c8a95a', '#e9f5a3'],
      count: 70,
    },
    stars: {
      stage: 'linear-gradient(180deg, #0c1222, #1a2340)',
      ink: '#f2eee6',
      colors: ['#f2eee6', '#d4b46a', '#8fa8c8'],
      count: 260,
    },
    confetti: {
      stage: 'linear-gradient(180deg, #1d1333, #2a1c4d)',
      ink: '#fff9e8',
      colors: ['#ffc83d', '#ff3fa4', '#7cf5e6', '#c7a7f5'],
      count: 90,
    },
    bubbles: {
      stage: 'linear-gradient(180deg, #1b2430, #2e6f8e)',
      ink: '#f2f5f8',
      colors: ['#e1e8f0', '#8fa8c8', '#7cf5e6'],
      count: 60,
    },
  };

export default function ParticlesDemo({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const level = useMotionLevel();
  const particles = useRef<ParticlesHandle>(null);
  const [kind, setKind] = useState<ParticleKind>('petals');
  const [formed, setFormed] = useState(false);
  const look = LOOKS[kind];

  const form = async () => {
    const { sampleShape } = await import('../particles.shape');
    particles.current?.formShape(
      sampleShape({ text: copy.monogram, fontFamily: 'Georgia, serif', fontWeight: 400 }, 3000),
      { fit: 0.82 },
    );
    setFormed(true);
  };

  const release = () => {
    particles.current?.formShape(null);
    setFormed(false);
  };

  return (
    <div>
      <div className="mkb-row" role="group">
        {PARTICLE_KINDS.map((option) => (
          <button
            key={option}
            type="button"
            className="mkb-btn"
            aria-pressed={kind === option}
            data-kind={option}
            onClick={() => {
              setKind(option);
              setFormed(false);
            }}
          >
            {copy.kinds[option]}
          </button>
        ))}
      </div>
      <div
        className="mkb-stage"
        data-testid="particles-stage"
        style={{ '--mkb-stage': look.stage, '--mkb-stage-ink': look.ink } as CSSProperties}
      >
        <Particles
          ref={particles}
          kind={kind}
          count={look.count}
          colors={look.colors}
          interactive
        />
        <p className="mkb-stage__title" data-dim={formed}>
          {copy.title}
        </p>
      </div>
      <div className="mkb-row" style={{ marginTop: 16 }}>
        <button
          type="button"
          className="mkb-btn"
          data-action="burst"
          onClick={() => particles.current?.burst(0.5, 0.55)}
        >
          {copy.burst}
        </button>
        <button
          type="button"
          className="mkb-btn"
          data-action={formed ? 'release' : 'form'}
          onClick={formed ? release : () => void form()}
        >
          {formed ? copy.release : copy.form}
        </button>
      </div>
      <p className="mkb-note">{level === 'minimo' ? copy.off : copy.hint}</p>
    </div>
  );
}

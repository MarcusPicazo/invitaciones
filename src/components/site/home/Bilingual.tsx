'use client';

import { useEffect, useRef, useState } from 'react';

import type { Locale } from '@/i18n/locales';

import { LivePhone, type LivePhonePoster } from '../LivePhone';
import { playSiteCue } from '../site-sound';
import { useSiteMotionLevel } from '../SiteMotion';

/**
 * Inglés y español: un mismo teléfono que alterna idioma con un toque. Muestra
 * la misma invitación en los dos idiomas (la demo real de cada uno) y avisa
 * del cambio a los lectores de pantalla (`aria-live`).
 */
export interface BilingualSide {
  locale: Locale;
  /** "EN" / "ES". */
  code: string;
  src: string;
  title: string;
  poster?: LivePhonePoster;
  /** "Show the invitation in Spanish". */
  switchLabel: string;
  /** "Showing the invitation in Spanish". */
  status: string;
}

interface BilingualProps {
  sides: readonly [BilingualSide, BilingualSide];
  labels: { group: string; tap: string };
}

export function Bilingual({ sides, labels }: BilingualProps) {
  const level = useSiteMotionLevel();
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const [inView, setInView] = useState(false);
  const current = sides[index] ?? sides[0];
  const other = sides[index === 0 ? 1 : 0] ?? sides[1];

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const show = (next: number) => {
    setTouched(true);
    setIndex(next);
    playSiteCue('tap');
  };

  return (
    <div ref={rootRef} className="st-bilingue__demo">
      <div className="st-bilingue__telefono" data-idioma={current.locale}>
        <LivePhone
          key={current.locale}
          src={current.src}
          title={current.title}
          poster={current.poster}
          live={inView && (level !== 'minimo' || touched)}
          autoEnter
          interactive={false}
          sizes="(min-width: 768px) 260px, 56vw"
        />
        {/* Todo el teléfono es el botón: un toque y cambia de idioma. */}
        <button
          type="button"
          className="st-bilingue__toque"
          onClick={() => show(index === 0 ? 1 : 0)}
        >
          <span className="sr-only">{other.switchLabel}</span>
          <span className="st-bilingue__pista voz-mono" aria-hidden="true">
            {labels.tap} · {current.code} → {other.code}
          </span>
        </button>
      </div>
      <div className="st-bilingue__conmuta" role="group" aria-label={labels.group}>
        {sides.map((side, sideIndex) => (
          <button
            key={side.locale}
            type="button"
            className="st-conmuta__opcion voz-mono"
            aria-pressed={sideIndex === index}
            onClick={() => show(sideIndex)}
          >
            {side.code}
            <span className="sr-only"> · {side.switchLabel}</span>
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {touched ? current.status : ''}
      </p>
    </div>
  );
}

import type { ReactNode } from 'react';

import { cx, hintClass } from '@/components/studio/ui';

interface BlockProps {
  title: ReactNode;
  lede?: ReactNode;
  /** Dato pequeño a la derecha del título. */
  aside?: ReactNode;
  children: ReactNode;
  testId?: string;
  className?: string;
}

/** Parte de un paso con su propio título (no se pliega: los pasos son cortos). */
export function Block({ title, lede, aside, children, testId, className }: BlockProps) {
  return (
    <section
      data-testid={testId}
      className={cx('border-line flex flex-col gap-4 border-t pt-5', className)}
    >
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-paper text-xl leading-tight">{title}</h3>
          {aside ? <span className="label-caps text-muted shrink-0">{aside}</span> : null}
        </div>
        {lede ? <p className={hintClass}>{lede}</p> : null}
      </div>
      {children}
    </section>
  );
}

type BadgeTone = 'gold' | 'muted' | 'quiet';

const BADGE_TONES: Record<BadgeTone, string> = {
  gold: 'border-gold/60 text-gold-2',
  muted: 'border-line text-paper-2',
  quiet: 'border-transparent bg-paper/10 text-paper-2',
};

/** Distintivo corto: "Obligatorio", "Opcional", "En uso". */
export function Badge({ tone = 'muted', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-medium tracking-[0.08em] whitespace-nowrap uppercase',
        BADGE_TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

/** Contenedor de un paso: separa sus partes y las deja respirar. */
export function StepBody({ children, testId }: { children: ReactNode; testId?: string }) {
  return (
    <div data-testid={testId} className="flex flex-col gap-6">
      {children}
    </div>
  );
}

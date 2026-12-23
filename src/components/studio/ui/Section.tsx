'use client';

import { useId, useState, type ReactNode } from 'react';

import { cx } from './styles';

interface SectionProps {
  title: ReactNode;
  /** Línea corta bajo el título, visible también con la sección cerrada. */
  summary?: ReactNode;
  /** Dato pequeño a la derecha del título: "3 de 5", "Activa". */
  badge?: ReactNode;
  defaultOpen?: boolean;
  /** Si se pasa, la sección es controlada desde fuera. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  testId?: string;
  children: ReactNode;
  className?: string;
}

/** Sección plegable del panel. El encabezado entero es el botón (44 px o más). */
export function Section({
  title,
  summary,
  badge,
  defaultOpen = false,
  open: controlled,
  onOpenChange,
  testId,
  children,
  className,
}: SectionProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const toggle = () => {
    setInner(!open);
    onOpenChange?.(!open);
  };

  return (
    <section className={cx('border-line border-t', className)} data-testid={testId}>
      <h3 className="m-0">
        <button
          type="button"
          id={`${id}-button`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={toggle}
          className="group flex min-h-14 w-full cursor-pointer items-center gap-3 py-3 text-left"
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-display text-paper text-xl leading-tight">{title}</span>
            {summary ? <span className="text-muted truncate text-sm">{summary}</span> : null}
          </span>
          {badge ? <span className="label-caps text-muted shrink-0">{badge}</span> : null}
          <svg
            viewBox="0 0 12 8"
            width="12"
            height="8"
            aria-hidden="true"
            className={cx(
              'text-muted group-hover:text-gold-2 shrink-0 transition-transform',
              open && 'rotate-180',
            )}
          >
            <path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </h3>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        hidden={!open}
        className="flex flex-col gap-4 pb-6"
      >
        {open ? children : null}
      </div>
    </section>
  );
}

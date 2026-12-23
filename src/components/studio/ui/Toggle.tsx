'use client';

import { useId, type ReactNode } from 'react';

import { cx, hintClass } from './styles';

interface ToggleProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: ReactNode;
  disabled?: boolean;
  testId?: string;
  className?: string;
}

/** Interruptor (sí / no). Toda la fila es el botón: 44 px de alto como mínimo. */
export function Toggle({
  label,
  checked,
  onChange,
  hint,
  disabled,
  testId,
  className,
}: ToggleProps) {
  const id = useId();
  return (
    <div className={cx('flex flex-col gap-1', className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={hint ? `${id}-hint` : undefined}
        disabled={disabled}
        data-testid={testId}
        onClick={() => onChange(!checked)}
        className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 rounded-xl text-left disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="text-paper text-base leading-snug">{label}</span>
        <span
          aria-hidden="true"
          className={cx(
            'relative h-7 w-12 shrink-0 rounded-full border transition-colors',
            checked ? 'border-gold bg-gold' : 'border-line bg-ink-3 group-hover:border-paper/40',
          )}
        >
          <span
            className={cx(
              'absolute top-1/2 size-5 -translate-y-1/2 rounded-full transition-[left,background-color]',
              checked ? 'bg-ink left-[1.45rem]' : 'bg-paper-2 left-1',
            )}
          />
        </span>
      </button>
      {hint ? (
        <p id={`${id}-hint`} className={hintClass}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

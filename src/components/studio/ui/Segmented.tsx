'use client';

import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

import { cx, hintClass, labelClass } from './styles';

export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  /** Nombre accesible, si `label` no es texto (un ícono). */
  ariaLabel?: string;
  disabled?: boolean;
}

interface SegmentedProps<T extends string> {
  /** Nombre del grupo. */
  label: ReactNode;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  hint?: ReactNode;
  hideLabel?: boolean;
  /** Reparte el ancho entre las opciones. */
  block?: boolean;
  /** Prefijo de `data-testid`: cada opción queda como `<testId>-<value>`. */
  testId?: string;
  className?: string;
}

/**
 * Elegir una entre pocas opciones (2 a 4), todas a la vista. Es un grupo de
 * radio: se entra con Tab y se cambia con las flechas.
 */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  hideLabel = false,
  block = false,
  testId,
  className,
}: SegmentedProps<T>) {
  const id = useId();
  const group = useRef<HTMLDivElement>(null);

  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : 0;
    if (step === 0) return;
    event.preventDefault();
    const enabled = options.map((option, at) => ({ option, at })).filter((o) => !o.option.disabled);
    const here = enabled.findIndex((entry) => entry.at === index);
    const next = enabled[(here + step + enabled.length) % enabled.length];
    if (!next) return;
    onChange(next.option.value);
    group.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next.at]?.focus();
  };

  return (
    <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      <span id={`${id}-label`} className={cx(labelClass, hideLabel && 'sr-only')}>
        {label}
      </span>
      <div
        ref={group}
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={cx('border-line bg-ink-2 flex rounded-full border p-1', !block && 'self-start')}
      >
        {options.map((option, index) => {
          const selected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={option.ariaLabel}
              disabled={option.disabled}
              tabIndex={selected ? 0 : -1}
              data-testid={testId ? `${testId}-${option.value}` : undefined}
              onClick={() => onChange(option.value)}
              onKeyDown={(event) => move(event, index)}
              className={cx(
                'inline-flex min-h-9 min-w-11 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-45',
                block && 'flex-1',
                selected ? 'bg-paper text-ink' : 'text-paper-2 hover:text-gold-2',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {hint ? (
        <p id={`${id}-hint`} className={hintClass}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

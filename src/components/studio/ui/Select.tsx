'use client';

import { useId, type ReactNode } from 'react';

import { describedBy, Field } from './Field';
import { controlClass, cx } from './styles';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface SelectProps<T extends string> {
  label: ReactNode;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  hint?: ReactNode;
  error?: ReactNode;
  disabled?: boolean;
  hideLabel?: boolean;
  testId?: string;
  className?: string;
}

/** Lista desplegable nativa: en el celular abre el selector del sistema. */
export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
  error,
  disabled,
  hideLabel,
  testId,
  className,
}: SelectProps<T>) {
  const id = useId();
  return (
    <Field
      label={label}
      htmlFor={id}
      hint={hint}
      error={error}
      hideLabel={hideLabel}
      className={className}
    >
      <select
        id={id}
        value={value}
        disabled={disabled}
        data-testid={testId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        className={cx(controlClass, 'cursor-pointer appearance-none bg-no-repeat pr-10')}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%23a79f93' stroke-width='1.6'/%3E%3C/svg%3E\")",
          backgroundPosition: 'right 0.95rem center',
          backgroundSize: '12px 8px',
        }}
        onChange={(event) => onChange(event.target.value as T)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

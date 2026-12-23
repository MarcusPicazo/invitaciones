'use client';

import { useRef, type KeyboardEvent, type ReactNode } from 'react';

import { cx } from '@/components/studio/ui';

export interface RadioCardOption<T extends string> {
  value: T;
  /** Nombre accesible, si el contenido no basta. */
  ariaLabel?: string;
  testId?: string;
  /** Contenido de la opción; recibe si está elegida. */
  render: (selected: boolean) => ReactNode;
}

interface RadioCardsProps<T extends string> {
  /** Nombre accesible del grupo. */
  label: string;
  value: T | null;
  options: readonly RadioCardOption<T>[];
  onChange: (value: T) => void;
  /** Clases del contenedor (cuadrícula o lista). */
  className?: string;
  /** Clases de cada opción; recibe si está elegida. */
  optionClassName?: (selected: boolean) => string;
  testId?: string;
}

const CARD = (selected: boolean) =>
  cx(
    'rounded-2xl border p-4 text-left transition-colors',
    selected ? 'border-gold bg-gold/10' : 'border-line bg-ink-2 hover:border-paper/40',
  );

/**
 * Elegir una entre varias opciones grandes (tarjetas, círculos de color). Es un
 * grupo de radio: se entra con Tab y se cambia con las flechas, Inicio y Fin.
 */
export function RadioCards<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  optionClassName = CARD,
  testId,
}: RadioCardsProps<T>) {
  const group = useRef<HTMLDivElement>(null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  // Sin opción elegida, el Tab entra por la primera.
  const tabStop = selectedIndex === -1 ? 0 : selectedIndex;

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number;
    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        next = (index + 1) % options.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        next = (index - 1 + options.length) % options.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = options.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const option = options[next];
    if (!option) return;
    onChange(option.value);
    group.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]')[next]?.focus();
  };

  return (
    <div
      ref={group}
      role="radiogroup"
      aria-label={label}
      data-testid={testId}
      className={className}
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
            tabIndex={index === tabStop ? 0 : -1}
            data-testid={option.testId}
            data-selected={selected ? 'true' : undefined}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cx('min-h-11 min-w-11 cursor-pointer', optionClassName(selected))}
          >
            {option.render(selected)}
          </button>
        );
      })}
    </div>
  );
}

import type { ReactNode } from 'react';

import { cx, errorClass, hintClass, labelClass } from './styles';

interface FieldProps {
  label: ReactNode;
  /** `id` del control al que pertenece la etiqueta. */
  htmlFor?: string;
  /** Ayuda corta debajo del control. Su `id` es `<htmlFor>-hint`. */
  hint?: ReactNode;
  /** Error en línea. Su `id` es `<htmlFor>-error`. */
  error?: ReactNode;
  /** Oculta la etiqueta a la vista (sigue existiendo para lectores de pantalla). */
  hideLabel?: boolean;
  /** Etiqueta sin `<label>` (para grupos de botones, que se nombran con `aria-labelledby`). */
  labelId?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Envoltura de un control: etiqueta arriba, ayuda y error abajo. Los controles
 * de este paquete (`TextInput`, `Select`…) ya la incluyen; úsala directa solo
 * para controles propios.
 */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  hideLabel = false,
  labelId,
  children,
  className,
}: FieldProps) {
  const labelClasses = cx(labelClass, hideLabel && 'sr-only');
  return (
    <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      {labelId ? (
        <span id={labelId} className={labelClasses}>
          {label}
        </span>
      ) : (
        <label htmlFor={htmlFor} className={labelClasses}>
          {label}
        </label>
      )}
      {children}
      {hint ? (
        <p id={htmlFor ? `${htmlFor}-hint` : undefined} className={hintClass}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className={errorClass} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Valor de `aria-describedby` para un control dentro de `Field`. */
export function describedBy(id: string, hint: unknown, error: unknown): string | undefined {
  const ids = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

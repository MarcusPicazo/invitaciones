'use client';

import { useTranslations } from 'next-intl';
import { useId, useState, type ReactNode } from 'react';

import { describedBy, Field } from './Field';
import { controlClass, cx } from './styles';

interface TextInputProps {
  label: ReactNode;
  value: string;
  /**
   * Recibe lo que la persona escribió. Si devuelve `false` (el dato no cumple y
   * no se guardó), el campo conserva lo escrito y muestra el error en línea.
   */
  onChange: (value: string) => boolean | void;
  hint?: ReactNode;
  /** Error propio. Tiene prioridad sobre el de "no se guardó". */
  error?: ReactNode;
  /** Texto del error cuando `onChange` devuelve `false`. Por defecto, "Revisa este campo". */
  invalidMessage?: ReactNode;
  /** Varias líneas (`<textarea>`). */
  multiline?: boolean;
  rows?: number;
  type?: 'text' | 'url' | 'date' | 'time' | 'number' | 'email' | 'tel';
  placeholder?: string;
  maxLength?: number;
  min?: number | string;
  max?: number | string;
  inputMode?: 'text' | 'numeric' | 'url' | 'email' | 'tel';
  autoComplete?: string;
  /** Idioma del texto, cuando no es el de la interfaz. */
  lang?: string;
  disabled?: boolean;
  hideLabel?: boolean;
  testId?: string;
  className?: string;
}

/**
 * Campo de texto del Estudio (una línea o varias).
 *
 * Guarda lo que la persona va escribiendo aunque el borrador no lo acepte
 * todavía (un nombre vacío a medio borrar, un enlace a medio escribir): así no
 * "rebota" al último valor válido. Mientras tanto muestra el error en línea y
 * la vista previa conserva el último valor bueno.
 */
export function TextInput({
  label,
  value,
  onChange,
  hint,
  error,
  invalidMessage,
  multiline = false,
  rows = 3,
  type = 'text',
  hideLabel,
  testId,
  className,
  lang,
  ...rest
}: TextInputProps) {
  const t = useTranslations('Studio.ui');
  const id = useId();
  const [focused, setFocused] = useState(false);
  // Lo escrito, mientras difiere de lo guardado: con el foco puesto o rechazado.
  const [typed, setTyped] = useState<{ text: string; rejected: boolean; against: string } | null>(
    null,
  );

  // Si el dato cambia desde fuera (importar, rellenar con ejemplo) lo escrito ya no vale.
  const stale = typed !== null && !focused && (!typed.rejected || typed.against !== value);
  const current = stale ? null : typed;
  const shown = current?.text ?? value;
  const shownError = error ?? (current?.rejected ? (invalidMessage ?? t('invalid')) : undefined);

  const handleChange = (text: string) => {
    const accepted = onChange(text) !== false;
    setTyped({ text, rejected: !accepted, against: value });
  };

  const shared = {
    id,
    value: shown,
    lang,
    'aria-invalid': shownError ? true : undefined,
    'aria-describedby': describedBy(id, hint, shownError),
    'data-testid': testId,
    onFocus: () => setFocused(true),
    onBlur: () => {
      setFocused(false);
      setTyped((now) => (now?.rejected ? now : null));
    },
    ...rest,
  };

  return (
    <Field
      label={label}
      htmlFor={id}
      hint={hint}
      error={shownError}
      hideLabel={hideLabel}
      className={className}
    >
      {multiline ? (
        <textarea
          {...shared}
          rows={rows}
          className={cx(controlClass, 'resize-y')}
          onChange={(event) => handleChange(event.target.value)}
        />
      ) : (
        <input
          {...shared}
          type={type}
          className={controlClass}
          onChange={(event) => handleChange(event.target.value)}
        />
      )}
    </Field>
  );
}

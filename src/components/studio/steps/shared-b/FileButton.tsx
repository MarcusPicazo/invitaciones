'use client';

import { useId, type ReactNode } from 'react';

import { buttonVariants, cx, type ButtonVariant } from '@/components/studio/ui';

interface FileButtonProps {
  /** Texto del botón. */
  children: ReactNode;
  /** Tipos aceptados, como en `<input accept>`. */
  accept: string;
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
  variant?: ButtonVariant;
  /** `data-testid` del `<input type="file">` (para subir archivos en las pruebas). */
  testId?: string;
  describedBy?: string;
  className?: string;
}

/**
 * Botón para elegir archivos. El `<input type="file">` de verdad sigue ahí
 * (oculto a la vista, no al teclado): recibe el foco y se abre con Enter o Espacio.
 */
export function FileButton({
  children,
  accept,
  multiple = false,
  disabled = false,
  onFiles,
  variant = 'secondary',
  testId,
  describedBy,
  className,
}: FileButtonProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cx(
        buttonVariants[variant],
        'has-[:focus-visible]:outline-gold-2 relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-3',
        disabled && 'cursor-not-allowed opacity-45',
        className,
      )}
    >
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        aria-describedby={describedBy}
        data-testid={testId}
        className="sr-only"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          // Vacía el campo: elegir el mismo archivo dos veces vuelve a avisar.
          event.target.value = '';
          if (files.length > 0) onFiles(files);
        }}
      />
      {children}
    </label>
  );
}

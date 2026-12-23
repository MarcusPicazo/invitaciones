'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';

import { Button } from './Button';
import type { ButtonVariant } from './styles';

interface ConfirmDialogProps {
  open: boolean;
  title: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  confirmVariant?: ButtonVariant;
  onConfirm: () => void;
  onCancel: () => void;
  testId?: string;
}

/**
 * Diálogo de confirmación. Usa `<dialog>` nativo: atrapa el foco, se cierra con
 * Escape y devuelve el foco a quien lo abrió.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel,
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
  testId,
}: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      data-testid={testId}
      // Escape y el botón "atrás" del celular cierran el diálogo: es cancelar.
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      // Un clic en el fondo (fuera de la tarjeta) también cancela.
      onClick={(event) => {
        if (event.target === ref.current) onCancel();
      }}
      className="bg-ink-2 text-paper border-line m-auto w-[min(92vw,30rem)] rounded-3xl border p-0 shadow-2xl backdrop:bg-black/70"
    >
      {open ? (
        <div className="flex flex-col gap-5 p-6">
          <h2 id={`${id}-title`} className="font-display text-2xl leading-tight">
            {title}
          </h2>
          {children ? <div className="text-paper-2 flex flex-col gap-3">{children}</div> : null}
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="ghost" onClick={onCancel} data-testid={testId && `${testId}-cancel`}>
              {cancelLabel}
            </Button>
            <Button
              variant={confirmVariant}
              onClick={onConfirm}
              data-testid={testId && `${testId}-confirm`}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}

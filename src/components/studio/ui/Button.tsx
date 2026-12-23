import type { ButtonHTMLAttributes } from 'react';

import { buttonVariants, cx, type ButtonVariant } from './styles';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Ocupa todo el ancho disponible. */
  block?: boolean;
  /** Más bajo que un botón normal no existe: `compact` solo quita relleno a los lados. */
  compact?: boolean;
}

/** Botón del Estudio. Siempre `type="button"` salvo que se pida otra cosa. */
export function Button({
  variant = 'secondary',
  block = false,
  compact = false,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(buttonVariants[variant], block && 'w-full', compact && 'px-3.5', className)}
      {...props}
    />
  );
}

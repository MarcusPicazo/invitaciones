import { cx } from '@/components/studio/ui';

interface PaletteSwatchProps {
  /** Colores de la paleta, en el orden en que se reparten por el círculo. */
  colors: readonly string[];
  selected?: boolean;
  /** Diámetro en píxeles. */
  size?: number;
  className?: string;
}

/** Reparte los colores en gajos iguales, empezando arriba. */
export function swatchGradient(colors: readonly string[]): string {
  if (colors.length === 0) return 'transparent';
  if (colors.length === 1) return colors[0] ?? 'transparent';
  const slice = 360 / colors.length;
  const stops = colors.map(
    (color, index) =>
      `${color} ${Math.round(index * slice)}deg ${Math.round((index + 1) * slice)}deg`,
  );
  return `conic-gradient(from -90deg, ${stops.join(', ')})`;
}

/**
 * Círculo que muestra los colores de una paleta. Es solo dibujo: el nombre lo
 * pone quien lo usa. Elegido, lleva un anillo dorado y una palomita.
 */
export function PaletteSwatch({
  colors,
  selected = false,
  size = 60,
  className,
}: PaletteSwatchProps) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'relative inline-flex shrink-0 items-center justify-center rounded-full transition-shadow',
        selected
          ? 'shadow-[0_0_0_2px_var(--color-ink),0_0_0_4px_var(--color-gold)]'
          : 'shadow-[0_0_0_1px_var(--color-line)]',
        className,
      )}
      style={{ width: size, height: size, background: swatchGradient(colors) }}
    >
      {selected ? (
        <span className="bg-ink text-gold-2 flex size-6 items-center justify-center rounded-full">
          <svg viewBox="0 0 12 10" width="12" height="10">
            <path d="M1 5.2l3.2 3.3L11 1.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </span>
      ) : null}
    </span>
  );
}

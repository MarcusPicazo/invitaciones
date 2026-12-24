import type { CSSProperties } from 'react';

import { brand } from '@/config/brand';

/**
 * `Wordmark` · el logotipo del sitio. Es **texto** (lee `brand.name`), no imagen:
 * cambiar el nombre sigue siendo editar `src/config/brand.ts`.
 *
 * Se dibuja en line-art: el contorno de las letras "se escribe" con
 * `stroke-dashoffset`, como el emblema de Synthetic Theatre. Sirve en servidor
 * y en cliente (solo CSS).
 *
 * ```tsx
 * <Wordmark />                              // píldora: pequeño, se escribe y se rellena
 * <Wordmark size="xl" />                    // cierre: gigante, se queda en contorno
 * <Wordmark size="md" draw="manual" />      // se escribe cuando un antepasado tiene data-wordmark="play"
 * ```
 *
 * - `size`: `sm` (píldora), `md` (obertura), `xl` (cierre, ocupa el ancho disponible).
 * - `draw`: `load` (al pintarse), `manual` (cuando un antepasado lleva
 *   `data-wordmark="play"`) o `none` (ya dibujado).
 * - `filled`: después de escribirse, la letra se rellena. Por defecto, solo en `sm`
 *   (un contorno de 1 px no se lee en tamaño pequeño).
 * - El color es `currentColor`. Con movimiento reducido aparece ya dibujado.
 */
export interface WordmarkProps {
  size?: 'sm' | 'md' | 'xl';
  draw?: 'load' | 'manual' | 'none';
  filled?: boolean;
  /** Segundos que tarda en escribirse. */
  duration?: number;
  className?: string;
}

export function Wordmark({
  size = 'sm',
  draw = 'load',
  filled = size === 'sm',
  duration = 0.6,
  className = '',
}: WordmarkProps) {
  const letters = Array.from(brand.name);
  return (
    <span
      className={`st-wordmark ${className}`}
      data-size={size}
      data-draw={draw}
      data-filled={filled ? '' : undefined}
      style={{ '--st-wm-dur': `${duration}s`, '--st-wm-n': letters.length } as CSSProperties}
    >
      <span className="sr-only">{brand.name}</span>
      {/* Da el ancho exacto del texto con la misma tipografía. */}
      <span className="st-wordmark__sizer" aria-hidden="true">
        {brand.name}
      </span>
      <svg className="st-wordmark__art" aria-hidden="true" focusable="false">
        <text className="st-wordmark__stroke" x="0" y="0.82em">
          {letters.map((letter, index) => (
            <tspan key={index} style={{ '--st-wm-i': index } as CSSProperties}>
              {letter}
            </tspan>
          ))}
        </text>
        {filled ? (
          <text className="st-wordmark__fill" x="0" y="0.82em">
            {brand.name}
          </text>
        ) : null}
      </svg>
    </span>
  );
}

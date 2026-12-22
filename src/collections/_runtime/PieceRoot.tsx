import type { ComponentPropsWithRef } from 'react';

import type { PieceId, PieceProps } from '../_contract/types';

interface PieceRootProps extends ComponentPropsWithRef<'div'> {
  /** Slug de la colección. La clase raíz será `cl-<slug>`. */
  collection: string;
  piece: PieceId;
  /** Las props que recibió la pieza. */
  context: Pick<PieceProps, 'data' | 'locale' | 'mode' | 'reducedMotion' | 'lite'>;
  /** Paleta por defecto de la colección, por si el evento no eligió una. */
  defaultPalette: string;
}

/**
 * Elemento raíz de toda pieza. Pone los atributos que el contrato exige y de los
 * que cuelgan los estilos de la colección:
 *
 * - `class="cl-<slug>"`: todos los estilos de la colección viven bajo esta clase.
 * - `lang`: idioma actual (cambia sin recargar).
 * - `data-piece`, `data-mode`, `data-palette`.
 * - `data-motion="full|reduced"` y `data-lite="true|false"`.
 */
export function PieceRoot({
  collection,
  piece,
  context,
  defaultPalette,
  className,
  children,
  ...rest
}: PieceRootProps) {
  return (
    <div
      {...rest}
      className={className ? `cl-${collection} ${className}` : `cl-${collection}`}
      lang={context.locale}
      data-collection={collection}
      data-piece={piece}
      data-mode={context.mode}
      data-palette={context.data.appearance.palette ?? defaultPalette}
      data-motion={context.reducedMotion ? 'reduced' : 'full'}
      data-lite={context.lite ? 'true' : 'false'}
    >
      {children}
    </div>
  );
}

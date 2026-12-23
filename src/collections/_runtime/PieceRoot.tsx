import type { ComponentPropsWithRef, CSSProperties } from 'react';

import { paletteVars, resolveLibraryPalette } from '../_contract/palettes';
import type { PieceId, PieceProps } from '../_contract/types';

interface PieceRootProps extends ComponentPropsWithRef<'div'> {
  /** Slug de la colección. La clase raíz será `cl-<slug>`. */
  collection: string;
  piece: PieceId;
  /** Las props que recibió la pieza. */
  context: Pick<PieceProps, 'data' | 'locale' | 'mode' | 'reducedMotion' | 'lite' | 'motion'>;
  /** Paleta por defecto de la colección, por si el evento no eligió una. */
  defaultPalette: string;
  /** Par tipográfico y apertura por defecto, si la colección ofrece más de uno. */
  defaultFontPair?: string;
  defaultIntro?: string;
}

/**
 * Elemento raíz de toda pieza. Pone los atributos que el contrato exige y de los
 * que cuelgan los estilos de la colección:
 *
 * - `class="cl-<slug>"`: todos los estilos de la colección viven bajo esta clase.
 * - `lang`: idioma actual (cambia sin recargar).
 * - `data-piece`, `data-mode`, `data-palette`.
 * - `data-motion="full|reduced"` y `data-lite="true|false"`.
 * - `data-level="cine|suave|minimo"`: nivel de movimiento (biblioteca `motion-kit`).
 * - `data-font-pair` y `data-opening`: par tipográfico y variante de apertura.
 * - Si la paleta es de la biblioteca: `data-palette-source="library"` (o
 *   `"custom"` con "Mi color") y las variables `--pal-*` en línea, que la
 *   colección reparte en las suyas.
 */
export function PieceRoot({
  collection,
  piece,
  context,
  defaultPalette,
  defaultFontPair,
  defaultIntro,
  className,
  style,
  children,
  ...rest
}: PieceRootProps) {
  const { appearance } = context.data;
  const paletteId = appearance.palette ?? defaultPalette;
  const library = resolveLibraryPalette(paletteId, appearance.customAccent);
  const level = context.motion?.level ?? (context.reducedMotion ? 'minimo' : 'cine');
  const fontPair = appearance.fontPair ?? defaultFontPair;
  const opening = appearance.intro ?? defaultIntro;
  return (
    <div
      {...rest}
      className={className ? `cl-${collection} ${className}` : `cl-${collection}`}
      lang={context.locale}
      data-collection={collection}
      data-piece={piece}
      data-mode={context.mode}
      data-palette={paletteId}
      data-palette-source={library ? (library.custom ? 'custom' : 'library') : undefined}
      data-font-pair={fontPair}
      data-opening={opening}
      data-motion={context.reducedMotion ? 'reduced' : 'full'}
      data-level={level}
      data-lite={context.lite ? 'true' : 'false'}
      style={library ? ({ ...paletteVars(library), ...style } as CSSProperties) : style}
    >
      {children}
    </div>
  );
}

import type { ComponentPropsWithRef, CSSProperties } from 'react';

import { libraryPaletteStyle } from '../_contract/palettes';
import type { PieceId, PieceProps } from '../_contract/types';

interface PieceRootProps extends ComponentPropsWithRef<'div'> {
  /** Slug de la colección. La clase raíz será `cl-<slug>`. */
  collection: string;
  piece: PieceId;
  /** Las props que recibió la pieza. */
  context: Pick<PieceProps, 'data' | 'locale' | 'mode' | 'motionLevel' | 'reducedMotion' | 'lite'>;
  /** Paleta por defecto de la colección, por si el evento no eligió una. */
  defaultPalette: string;
  /**
   * Par tipográfico y apertura por defecto de la colección
   * (`manifest.defaultFontPair`, `manifest.defaultIntro`), por si el evento no
   * eligió.
   */
  defaults?: { fontPair?: string; intro?: string };
}

/**
 * Elemento raíz de toda pieza. Pone los atributos que el contrato exige y de los
 * que cuelgan los estilos de la colección:
 *
 * - `class="cl-<slug>"`: todos los estilos de la colección viven bajo esta clase.
 * - `lang`: idioma actual (cambia sin recargar).
 * - `data-piece`, `data-mode`, `data-palette`.
 * - `data-palette-mode="own|tokens"`. Con una paleta propia de la colección
 *   (`own`) los colores viven en su CSS, bajo `[data-palette='<id>']`. Con una
 *   paleta de la biblioteca (`tokens`), con o sin "Mi color", el elemento
 *   recibe en `style` las variables `--p-ink`, `--p-base`, `--p-accent`,
 *   `--p-accent2`, `--p-soft` y sus derivadas legibles (`--p-accent-on-ink`,
 *   `--p-accent-on-base`, `--p-accent-fill`, `--p-on-accent`,
 *   `--p-accent2-on-ink`, `--p-accent2-on-base`, `--p-on-soft`), y la colección las mapea a sus propias variables en
 *   un bloque `[data-palette-mode='tokens']`.
 * - `data-font-pair` y `data-intro-variant`: par tipográfico y apertura elegidos.
 *   (No se llama `data-intro` porque las colecciones ya usan ese atributo para
 *   la fase de su apertura.)
 * - `data-motion-level="cine|suave|minimo"`.
 * - `data-motion="full|reduced"` y `data-lite="true|false"`, como siempre.
 */
export function PieceRoot({
  collection,
  piece,
  context,
  defaultPalette,
  defaults,
  className,
  style,
  children,
  ...rest
}: PieceRootProps) {
  const { appearance } = context.data;
  const palette = appearance.palette ?? defaultPalette;
  // "Mi color" solo se aplica sobre una paleta de la biblioteca: con una paleta
  // propia no hay tinta ni fondo de dónde derivar, y se ignora.
  const tokens = libraryPaletteStyle(palette, appearance.customAccent);

  return (
    <div
      {...rest}
      className={className ? `cl-${collection} ${className}` : `cl-${collection}`}
      style={tokens ? ({ ...tokens, ...style } as CSSProperties) : style}
      lang={context.locale}
      data-collection={collection}
      data-piece={piece}
      data-mode={context.mode}
      data-palette={palette}
      data-palette-mode={tokens ? 'tokens' : 'own'}
      data-font-pair={appearance.fontPair ?? defaults?.fontPair}
      data-intro-variant={appearance.intro ?? defaults?.intro}
      data-motion-level={context.motionLevel}
      data-motion={context.reducedMotion ? 'reduced' : 'full'}
      data-lite={context.lite ? 'true' : 'false'}
    >
      {children}
    </div>
  );
}

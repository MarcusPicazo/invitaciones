import type { CSSProperties } from 'react';

import { TEXTURE_DEFAULTS, textureOpacity, textureUri, type TextureKind } from './texture.logic';

import './Texture.css';

/**
 * `Texture` · la superficie de la colección: grano, papel, tinta o ruido.
 *
 * ```tsx
 * <section style={{ position: 'relative' }}>
 *   <Texture kind="paper" color="var(--ink)" opacity={0.12} />
 *   …
 * </section>
 * ```
 *
 * - Una sola capa que cubre a su contenedor (`position: relative`). Va con
 *   `aria-hidden` y no recibe toques.
 * - `kind`: `grain` (grano de película), `paper` (fibras), `ink` (manchas de
 *   acuarela) o `noise` (motas). El dibujo se genera una vez (SVG en línea de
 *   menos de 1 KB) y se repite: sin imágenes y sin repintar al hacer scroll.
 * - `color` tiñe la textura (por defecto, `currentColor`); `opacity` la
 *   intensidad; `size` el lado de la loseta en px; `seed` cambia el dibujo;
 *   `blend` la mezcla con el fondo (fija, nunca animada).
 * - No tiene estado ni necesita JavaScript: sirve igual en componentes de servidor.
 * - Se apaga sola en modo ligero (`data-lite="true"`, ahorro de datos).
 */

export type { TextureKind } from './texture.logic';
export { TEXTURE_KINDS } from './texture.logic';

export interface TextureProps {
  kind?: TextureKind;
  /** Color de la textura. Por defecto, `currentColor`. */
  color?: string;
  /** Intensidad (0–1). Cada textura trae la suya. */
  opacity?: number;
  /** Lado de la loseta en px (64–1024). */
  size?: number;
  /** Semilla del ruido: otra semilla, otro dibujo. */
  seed?: number;
  /** Mezcla con el fondo. Por defecto, `normal`. */
  blend?: 'normal' | 'multiply' | 'screen' | 'overlay' | 'soft-light';
  className?: string;
}

export function Texture({
  kind = 'grain',
  color,
  opacity,
  size,
  seed,
  blend,
  className,
}: TextureProps) {
  const style = {
    '--mk-texture-image': textureUri(kind, size, seed),
    '--mk-texture-size': `${size ?? TEXTURE_DEFAULTS[kind].tile}px`,
    '--mk-texture-opacity': textureOpacity(kind, opacity),
    ...(color ? { '--mk-texture-color': color } : null),
    ...(blend && blend !== 'normal' ? { mixBlendMode: blend } : null),
  } as CSSProperties;
  return (
    <span
      className={className ? `mk-texture ${className}` : 'mk-texture'}
      aria-hidden="true"
      data-kind={kind}
      style={style}
    />
  );
}

import type { PreviewDevice } from './types';

/**
 * Geometría del marco de la vista previa. La pieza siempre se pinta a su tamaño
 * real (un teléfono de 390 px o una pantalla de 1280 px) dentro de un `<iframe>`
 * y se encoge con `transform: scale()` hasta caber en el espacio disponible:
 * así se comporta igual que en el dispositivo de verdad. Puro, con pruebas.
 */

export const PHONE = { width: 390, height: 844 } as const;
export const DESKTOP = { width: 1280, minHeight: 720, maxHeight: 900 } as const;
/** Grosor del borde del teléfono dibujado alrededor de la pieza. */
export const PHONE_BEZEL = 10;

export interface FrameInput {
  /** Espacio disponible para el marco, en píxeles. */
  available: { width: number; height: number };
  device: PreviewDevice;
  /** `true` en pantallas anchas (panel a la izquierda); `false` en el celular. */
  wide: boolean;
  /**
   * Solo en el celular: altura que la hoja de controles le quita ahora a la
   * vista previa respecto de cuando está asomada. La pieza conserva su altura
   * completa y se encoge, en lugar de recortarse.
   */
  hiddenHeight?: number;
}

export interface FrameLayout {
  /** Tamaño real con el que se pinta la pieza. */
  width: number;
  height: number;
  /** Cuánto se encoge para caber (1 = tamaño real). */
  scale: number;
  /** Borde del marco en píxeles (0 si la pieza va a sangre). */
  bezel: number;
  kind: 'phone' | 'bleed' | 'screen';
}

const MIN_SCALE = 0.1;

const fit = (scale: number): number =>
  Number.isFinite(scale) ? Math.min(1, Math.max(MIN_SCALE, scale)) : 1;

export function previewFrame({
  available,
  device,
  wide,
  hiddenHeight = 0,
}: FrameInput): FrameLayout {
  const { width, height } = available;

  if (device === 'desktop') {
    const margin = wide ? 28 : 10;
    const ratio = width > 0 ? height / width : 0.625;
    const screenHeight = wide
      ? Math.round(Math.min(DESKTOP.maxHeight, Math.max(DESKTOP.minHeight, DESKTOP.width * ratio)))
      : 800;
    return {
      width: DESKTOP.width,
      height: screenHeight,
      scale: fit(
        Math.min((width - margin * 2) / DESKTOP.width, (height - margin * 2) / screenHeight),
      ),
      bezel: 1,
      kind: 'screen',
    };
  }

  if (wide) {
    const margin = 24;
    const outerWidth = PHONE.width + PHONE_BEZEL * 2;
    const outerHeight = PHONE.height + PHONE_BEZEL * 2;
    return {
      ...PHONE,
      scale: fit(Math.min((width - margin * 2) / outerWidth, (height - margin * 2) / outerHeight)),
      bezel: PHONE_BEZEL,
      kind: 'phone',
    };
  }

  // En el celular la pieza ocupa todo el ancho, como la verá el invitado.
  const fullHeight = Math.max(320, Math.round(height + Math.max(0, hiddenHeight)));
  return {
    width: Math.max(280, Math.round(width)),
    height: fullHeight,
    scale: fit(height / fullHeight),
    bezel: 0,
    kind: 'bleed',
  };
}

import { clamp } from './easings';

export { damp } from './magnetic.logic';

/** Inclinación normalizada: cada eje va de −1 a 1. */
export interface TiltValue {
  x: number;
  y: number;
}

export const NO_TILT: TiltValue = { x: 0, y: 0 };

export interface TiltBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Inclinación según dónde está el puntero dentro de una caja (la ventana o el elemento). */
export function pointerTilt(clientX: number, clientY: number, box: TiltBox): TiltValue {
  if (box.width <= 0 || box.height <= 0) return NO_TILT;
  return {
    x: clamp(((clientX - box.left) / box.width) * 2 - 1, -1, 1),
    y: clamp(((clientY - box.top) / box.height) * 2 - 1, -1, 1),
  };
}

/** Lectura del giroscopio: `beta` (adelante-atrás) y `gamma` (izquierda-derecha), en grados. */
export interface Orientation {
  beta: number;
  gamma: number;
}

/**
 * Inclinación a partir del giroscopio, relativa a la postura de reposo
 * (`baseline`: cómo sostiene el teléfono el invitado). `maxDegrees` es el giro
 * que da la inclinación completa; `screenAngle`, la rotación de la pantalla.
 */
export function orientationTilt(
  reading: Orientation,
  baseline: Orientation,
  maxDegrees: number,
  screenAngle = 0,
): TiltValue {
  const range = Math.max(1, maxDegrees);
  const beta = reading.beta - baseline.beta;
  const gamma = reading.gamma - baseline.gamma;
  const angle = (((Math.round(screenAngle / 90) * 90) % 360) + 360) % 360;
  // En horizontal los ejes del teléfono se intercambian respecto a la pantalla.
  const [x, y] =
    angle === 90
      ? [beta, -gamma]
      : angle === 270
        ? [-beta, gamma]
        : angle === 180
          ? [-gamma, -beta]
          : [gamma, beta];
  return { x: clamp(x / range, -1, 1), y: clamp(y / range, -1, 1) };
}

/**
 * La postura de reposo sigue despacio a la lectura: si el invitado cambia de
 * postura, la inclinación vuelve sola al centro en vez de quedarse torcida.
 * `rate` es la fracción por lectura (el sensor da unas 60 por segundo): con el
 * valor por defecto tarda unos segundos en volver al centro.
 */
export function adaptBaseline(
  baseline: Orientation,
  reading: Orientation,
  rate = 0.004,
): Orientation {
  const amount = clamp(rate);
  return {
    beta: baseline.beta + (reading.beta - baseline.beta) * amount,
    gamma: baseline.gamma + (reading.gamma - baseline.gamma) * amount,
  };
}

/** Inclinación al arrastrar: media caja de recorrido da la inclinación completa. */
export function dragTilt(deltaX: number, deltaY: number, box: TiltBox): TiltValue {
  if (box.width <= 0 || box.height <= 0) return NO_TILT;
  return {
    x: clamp(deltaX / (box.width / 2), -1, 1),
    y: clamp(deltaY / (box.height / 2), -1, 1),
  };
}

/** `true` cuando ya no hay diferencia visible entre dos inclinaciones. */
export const tiltSettled = (a: TiltValue, b: TiltValue, epsilon = 0.0015) =>
  Math.abs(a.x - b.x) < epsilon && Math.abs(a.y - b.y) < epsilon;

/** Permiso del sensor de movimiento. */
export type TiltPermission = 'granted' | 'prompt' | 'denied' | 'unsupported';

/** Estado inicial del permiso según lo que ofrece el navegador. */
export function initialPermission(hasSensorApi: boolean, needsRequest: boolean): TiltPermission {
  if (!hasSensorApi) return 'unsupported';
  return needsRequest ? 'prompt' : 'granted';
}

import { DemoBoard } from './DemoBoard';

/**
 * `/dev/motion-kit`: tablero interno con una demostración de cada módulo de la
 * biblioteca de movimiento. Opciones en la dirección:
 *
 *   ?level=cine|suave|minimo   fuerza el nivel de movimiento
 *   ?only=<módulo>             muestra solo un módulo (ej. `?only=particles`)
 *   ?lang=es                   textos en español
 *   ?motion=reduced            como si el sistema pidiera menos movimiento
 */
export default function MotionKitPage() {
  return <DemoBoard />;
}

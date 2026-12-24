import { Fraunces } from 'next/font/google';

/**
 * Familia variable para las demostraciones del grupo C (el peso animado de
 * `BigWord` necesita un eje de peso). Sin precarga: solo se baja si la demo se ve.
 */
export const demoDisplay = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz', 'SOFT'],
  display: 'swap',
  preload: false,
  variable: '--mkc-display',
});

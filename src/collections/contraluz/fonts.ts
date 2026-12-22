import { Bodoni_Moda, DM_Mono, Hanken_Grotesk } from 'next/font/google';

/**
 * Fuentes de Contraluz, servidas desde nuestro propio dominio con `next/font`.
 *
 * - Bodoni Moda (títulos, con cursivas), Hanken Grotesk (texto) y DM Mono
 *   (etiquetas en mayúsculas).
 * - Bodoni Moda trae el eje de tamaño óptico (`opsz`): es lo que adelgaza los
 *   trazos finos en los títulos grandes.
 *
 * Ninguna lleva precarga (`preload: false`): Next.js precarga por ruta, no por
 * colección, y la ruta de una pieza sirve a todas las colecciones. Con precarga,
 * cada invitado descargaba también las fuentes de las demás.
 */
const display = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--ctz-font-display',
});

const text = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--ctz-font-text',
});

const mono = DM_Mono({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--ctz-font-mono',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = `${display.variable} ${text.variable} ${mono.variable}`;

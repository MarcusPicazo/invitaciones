import { Bodoni_Moda, DM_Mono, Hanken_Grotesk } from 'next/font/google';

/**
 * Fuentes de Contraluz, servidas desde nuestro propio dominio con `next/font`.
 *
 * - Bodoni Moda (títulos, con cursivas) y Hanken Grotesk (texto) se precargan.
 * - DM Mono (etiquetas en mayúsculas) llega después: `preload: false`.
 * - Bodoni Moda trae el eje de tamaño óptico (`opsz`): es lo que adelgaza los
 *   trazos finos en los títulos grandes.
 */
const display = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  variable: '--ctz-font-display',
});

const text = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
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

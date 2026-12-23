import { Bodoni_Moda, Hanken_Grotesk, Instrument_Sans, Instrument_Serif } from 'next/font/google';

/**
 * Fuentes de Marea, servidas desde nuestro dominio con `next/font`.
 *
 * Ninguna lleva precarga: declarar una familia no la descarga, el navegador
 * solo baja las del par tipográfico en uso (`[data-font-pair]` en `theme.css`).
 */
const modernaDisplay = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--mr-font-moderna-display',
});

const modernaText = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--mr-font-moderna-text',
});

const editorialDisplay = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--mr-font-editorial-display',
});

const editorialText = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--mr-font-editorial-text',
});

/** Clases que definen las variables de fuente. Van en el elemento raíz de cada pieza. */
export const fontClassName = [modernaDisplay, modernaText, editorialDisplay, editorialText]
  .map((font) => font.variable)
  .join(' ');

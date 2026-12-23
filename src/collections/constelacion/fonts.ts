import { Bodoni_Moda, Hanken_Grotesk, Instrument_Sans, Instrument_Serif } from 'next/font/google';

/**
 * Fuentes de Constelación, una pareja por par tipográfico. Ninguna lleva
 * precarga: el navegador solo baja las del par en uso (`[data-font-pair]`).
 */
const editorialDisplay = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--co-font-editorial-display',
});

const editorialText = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--co-font-editorial-text',
});

const modernaDisplay = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--co-font-moderna-display',
});

const modernaText = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--co-font-moderna-text',
});

export const fontClassName = [editorialDisplay, editorialText, modernaDisplay, modernaText]
  .map((font) => font.variable)
  .join(' ');

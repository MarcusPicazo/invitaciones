import { Instrument_Sans, Instrument_Serif, Manrope, Unbounded } from 'next/font/google';

/**
 * Fuentes de Promoción. `grotesca` (por defecto): Unbounded para los títulos
 * gigantes y Manrope para el texto. `moderna`: Instrument Serif e Instrument
 * Sans. Ninguna lleva precarga: el navegador solo baja las del par en uso.
 */
const grotescaDisplay = Unbounded({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pr-font-grotesca-display',
});

const grotescaText = Manrope({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pr-font-grotesca-text',
});

const modernaDisplay = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--pr-font-moderna-display',
});

const modernaText = Instrument_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--pr-font-moderna-text',
});

export const fontClassName = [grotescaDisplay, grotescaText, modernaDisplay, modernaText]
  .map((font) => font.variable)
  .join(' ');

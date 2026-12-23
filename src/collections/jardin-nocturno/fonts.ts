import { Bodoni_Moda, Cormorant_Garamond, Figtree, Hanken_Grotesk } from 'next/font/google';

/**
 * Fuentes de Jardín Nocturno, una pareja por par tipográfico. Ninguna lleva
 * precarga: el navegador solo baja las del par en uso (`[data-font-pair]`).
 */
const romanticaDisplay = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--jn-font-romantica-display',
});

const romanticaText = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--jn-font-romantica-text',
});

const editorialDisplay = Bodoni_Moda({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
  display: 'swap',
  preload: false,
  variable: '--jn-font-editorial-display',
});

const editorialText = Hanken_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--jn-font-editorial-text',
});

export const fontClassName = [romanticaDisplay, romanticaText, editorialDisplay, editorialText]
  .map((font) => font.variable)
  .join(' ');

import { Cormorant_Garamond, Figtree, Gloock } from 'next/font/google';

/**
 * Fuentes de Corona de Luz. Los dos pares comparten el texto (Figtree) y
 * cambian los títulos: Cormorant Garamond (`romantica`) o Gloock (`fiesta`).
 * Ninguna lleva precarga: el navegador solo baja las del par en uso.
 */
const romanticaDisplay = Cormorant_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  preload: false,
  variable: '--cdl-font-romantica',
});

const fiestaDisplay = Gloock({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--cdl-font-fiesta',
});

const text = Figtree({
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--cdl-font-text',
});

export const fontClassName = [romanticaDisplay, fiestaDisplay, text]
  .map((font) => font.variable)
  .join(' ');
